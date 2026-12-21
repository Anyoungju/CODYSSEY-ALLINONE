"""Exercise real Git collection and mocked HTTP contracts without API costs."""

import contextlib
import importlib.util
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError, URLError

spec = importlib.util.spec_from_file_location(
    "draft_cli", Path(__file__).parents[1] / "main.py"
)
app = importlib.util.module_from_spec(spec)
spec.loader.exec_module(app)


class DraftTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp = tempfile.TemporaryDirectory()
        self.previous = Path.cwd()
        os.chdir(self.temp.name)
        self.addCleanup(self.temp.cleanup)
        self.addCleanup(os.chdir, self.previous)
        for args in [
            ("init", "-q"),
            ("config", "user.name", "Test"),
            ("config", "user.email", "test@example.invalid"),
        ]:
            result = subprocess.run(["git", *args], capture_output=True)
            self.assertEqual(
                result.returncode, 0, result.stderr.decode(errors="replace")
            )
        Path("app.txt").write_text("before\n", encoding="utf-8")
        Path(".env").write_text("SECRET=do-not-send\n", encoding="utf-8")
        subprocess.run(["git", "add", "."], check=True, capture_output=True)
        subprocess.run(
            ["git", "commit", "-qm", "initial"],
            check=True,
            capture_output=True,
        )

    def change(self) -> None:
        Path("app.txt").write_text("after\n", encoding="utf-8")

    def test_clean_repository_never_calls_api(self) -> None:
        with (
            patch.object(app, "request_draft") as request,
            contextlib.redirect_stdout(io.StringIO()),
        ):
            self.assertEqual(app.main(["commit"]), 0)
        request.assert_not_called()

    def test_real_git_masks_and_excludes_sensitive_file(self) -> None:
        Path("app.txt").write_text(
            "email=person@example.com\napi_key=private-value\n",
            encoding="utf-8",
        )
        Path(".env").write_text("SECRET=changed-private\n", encoding="utf-8")
        status, diff = app.collect_changes(False, True)
        self.assertNotIn(".env", status + diff)
        self.assertNotIn("private-value", diff)
        self.assertNotIn("person@example.com", diff)
        self.assertIn("[REDACTED]", diff)

    def test_staged_only(self) -> None:
        self.change()
        self.assertEqual(app.collect_changes(True, True)[1], "")
        subprocess.run(["git", "add", "app.txt"], check=True)
        self.assertIn("+after", app.collect_changes(True, True)[1])

    def test_nested_directory_rejected(self) -> None:
        Path("sub").mkdir()
        os.chdir("sub")
        with self.assertRaises(app.DraftError):
            app.collect_changes(False, True)

    def test_safe_limit(self) -> None:
        Path("app.txt").write_text("line\n" * 201, encoding="utf-8")
        with self.assertRaises(app.DraftError):
            app.collect_changes(False, True)

    def test_preview_never_calls_api(self) -> None:
        self.change()
        with (
            patch.object(app, "request_draft") as request,
            contextlib.redirect_stdout(io.StringIO()),
        ):
            self.assertEqual(app.main(["pr", "--preview"]), 0)
        request.assert_not_called()

    def test_missing_key(self) -> None:
        with (
            patch.object(app.os, "environ", {}),
            self.assertRaises(app.DraftError),
        ):
            app.request_draft(app.parse_args(["commit"]), [])

    def test_commit_and_pr_http_workflow(self) -> None:
        self.change()
        for command, body in [
            ("commit", "- app.txt 변경"),
            (
                "pr",
                "## Why\n- 개선\n\n## What\n- app.txt\n\n## How to Test\n- 실행 확인",
            ),
        ]:
            data = {
                "choices": [
                    {
                        "finish_reason": "stop",
                        "message": {
                            "content": json.dumps(
                                {"title": "fix: app 수정", "body": body}
                            )
                        },
                    }
                ]
            }
            with (
                patch.object(
                    app.os, "environ", dict(os.environ, AI_API_KEY="test-only")
                ),
                patch.object(app, "urlopen") as urlopen,
            ):
                urlopen.return_value.__enter__.return_value.read.return_value = json.dumps(
                    data
                ).encode()
                output = io.StringIO()
                with contextlib.redirect_stdout(output):
                    self.assertEqual(app.main([command]), 0)
                self.assertIn("fix: app 수정", output.getvalue())
                urlopen.assert_called_once()
                payload = json.loads(urlopen.call_args.args[0].data)
                self.assertIn("+after", payload["messages"][1]["content"])

    def test_http_and_network_errors_hide_credentials(self) -> None:
        errors = [
            HTTPError("https://example.invalid", 401, "secret", {}, None),
            URLError("private-value"),
        ]
        for error in errors:
            with (
                patch.object(
                    app.os, "environ", dict(os.environ, AI_API_KEY="test-only")
                ),
                patch.object(app, "urlopen", side_effect=error),
            ):
                with self.assertRaises(app.DraftError) as result:
                    app.request_draft(app.parse_args(["commit"]), [])
                self.assertNotIn("private-value", str(result.exception))

    def test_format_validation(self) -> None:
        for draft in [{"title": "x" * 73}, {"title": "a\nb"}, {"title": ""}]:
            with self.assertRaises(app.DraftError):
                app.validate_draft("commit", draft)
        with self.assertRaises(app.DraftError):
            app.validate_draft(
                "pr", {"title": "fix: change", "body": "## Why\n- reason"}
            )
        self.assertEqual(
            app.validate_draft("commit", {"title": "fix: change"})[0],
            "fix: change",
        )


if __name__ == "__main__":
    unittest.main()

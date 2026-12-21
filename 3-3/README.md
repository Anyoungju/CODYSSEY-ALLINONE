# 3-3 · AI Git 커밋·PR 초안 생성기

Python 3.10 이상과 Git만 필요합니다. 외부 Python 패키지는 사용하지 않습니다.
Git 명령은 읽기 전용이며 커밋·push·PR 등록을 자동 실행하지 않습니다.

## 실행

저장소를 clone한 뒤 **Git 루트**에서 실행합니다. 새 파일은 `git add 파일명`으로 추적에 넣어야 diff에 포함됩니다.

```powershell
# 본인 컴퓨터에 AI_API_KEY 환경변수를 먼저 설정하세요. 키를 명령 기록에 적지 마세요.
python 3-3/main.py commit --preview
python 3-3/main.py commit --model gpt-4o-mini --temperature 0.2 --max-tokens 800
python 3-3/main.py pr --context "변경 이유: 입력 검증 강화. 실제 확인: 단위 테스트 통과"
python 3-3/main.py commit --staged
python -m unittest discover -s 3-3/tests -v
```

환경변수 `AI_API_KEY`(또는 `OPENAI_API_KEY`)에 API 키를 설정합니다.
기본 API는 OpenAI Chat Completions입니다. 호환 제공업체는 `AI_API_URL`에 전체 HTTPS 엔드포인트를 설정합니다.
`.env` 파일을 자동 로드하지 않습니다. 키는 저장소에 넣지 않습니다.
키 없이도 `--preview`와 단위 테스트를 실행할 수 있습니다.

## 옵션과 설계

| 옵션 | 기본값 | 의미 |
|---|---|---|
| `--model` / `-model` | gpt-4o-mini | 생성 모델 |
| `--temperature` / `-temperature` | 0.2 | 0~2, 높으면 표현 다양성 증가 |
| `--max-tokens` / `-max-tokens` | 800 | 출력 토큰 한도; 잘림은 오류로 처리 |
| `--safe-mode` / `-safe-mode` | 켜짐 | 마스킹과 10파일·200줄 제한 |
| `--no-safe-mode` | 꺼짐 | 마스킹·줄 제한 해제. 민감 경로 제외와 60KB 제한은 유지 |
| `--staged` | 꺼짐 | 인덱스 diff만 사용; 기본은 HEAD 대비 작업 트리 |
| `--context` | 빈 문자열 | 변경 이유·실제 테스트 맥락 |
| `--preview` | 꺼짐 | API 호출 없이 실제 입력 확인 |

`git status --short`와 `git diff`를 subprocess 인자 배열로 수집합니다. shell을 사용하지 않고 외부 diff와 textconv도 끕니다.
양식·길이·추측 금지를 system 메시지에, diff·사용자 맥락을 JSON 자료에 넣습니다.
응답 JSON의 제목 한 줄·커밋 72자/PR 80자·PR 필수 섹션과 불릿을 검증합니다.
잘못된 출력은 실패로 알려주며 누락 내용을 꾸며 채우거나 추가 API 호출로 자동 재시도하지 않습니다.
각 명령은 API를 정확히 한 번 호출하고 호출 횟수를 stderr에 기록합니다.

## 출력 예시 (양식 설명용, 실 API 생성 증빙 아님)

```text
--- Commit Message ---
fix: 입력 검증 오류 수정

- main.py의 잘못된 입력 처리를 보완
----------------------
검토 후 복사해서 적용해 주세요.
```

```text
--- PR Title ---
fix: 입력 검증 오류 수정

--- PR Body ---
## Why
- 잘못된 입력에 대한 오류 안내가 필요함

## What
- main.py 입력 검증 보완

## How to Test
- python -m unittest discover -s 3-3/tests -v
----------------------
검토 후 복사해서 적용해 주세요.
```

## 보안·비용·검증 상태

- `.env`, `.env.*`, `*.key`, `*.pem`, 이름에 secret/credential이 든 경로를 Git pathspec으로 읽기 전부터 제외합니다.
- 기본 안전 모드는 이메일, 흔한 토큰, password/api_key/secret/token 대입값을 마스킹합니다. 완벽한 비밀 탐지기는 아닙니다. `--preview`로 실제 전송 내용을 먼저 검토하세요.
- 최대 10파일·200줄, 전체 diff 60KB, context 4000자, 응답 토큰 4096까지로 제한합니다. 입력을 나누면 비용을 줄일 수 있습니다.
- 실제 생성 결과는 diff 누락이나 잘못된 테스트 설명이 없는지 검토하고 적용합니다.
- 2026-12-21: 실제 임시 Git 저장소와 모의 HTTP를 사용하는 테스트 10개 통과. **API 키 미설정으로 실제 외부 AI API 호출은 아직 미검증입니다. 미션 완전 완료로 표시하지 않습니다.**
- [테스트 기록](evidence/tests.txt). 모의 HTTP 성공은 실 API 인증·과금·모델 호환성을 증명하지 않습니다.
- [OpenAI Chat Completions API 명세](https://developers.openai.com/api/reference/resources/chat) 기준으로 요청을 구성했습니다. 선택한 모델이 temperature·max_tokens·JSON 출력을 지원해야 합니다.

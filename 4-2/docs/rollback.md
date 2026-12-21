# 변경 전 복구 계획 — 2026-12-21

전용 컨테이너 `codyssey-4-2`의 콘솔 `docker exec -it -u learner codyssey-4-2 bash`를 확보한 뒤 설정한다. Windows 호스트의 방화벽과 SSH는 변경하지 않는다.

1. SSH 변경 전 `/etc/ssh/sshd_config.before-agent`로 원본을 백업한다.
2. 20022와 15034 허용 규칙을 먼저 넣고 방화벽을 활성화한다.
3. 설정 오류 시 콘솔에서 `sudo rm /etc/ssh/sshd_config.d/00-agent.conf` 후 `sudo cp /etc/ssh/sshd_config.before-agent /etc/ssh/sshd_config`, `sudo /usr/sbin/sshd -t`를 수행한다. 기존 sshd의 PID를 확인해 TERM으로 종료하고 `sudo /usr/sbin/sshd`로 다시 시작한다. 확인 전 기존 접속을 닫지 않는다.
4. 방화벽 문제 시 콘솔에서 `sudo ufw disable`. 규칙만 되돌릴 때 `sudo ufw --force delete allow 20022/tcp`, `sudo ufw --force delete allow 15034/tcp`. 다시 적용할 때 두 `sudo ufw allow .../tcp` 명령을 사용한다. SSH 포트 자체는 보너스 실습에서 되돌리지 않는다.
5. ACL만 되돌릴 때 `sudo setfacl -x u:agent-test,d:u:agent-test /home/agent-admin/agent-app/upload_files`. 재적용은 `sudo setfacl -m u:agent-test:r-x,d:u:agent-test:r-x /home/agent-admin/agent-app/upload_files`.
6. 실습 종료는 `docker stop codyssey-4-2`. 컨테이너 삭제는 산출물 보관을 확인한 후 별도로 수행한다. 비밀 키 파일은 Git에 올리지 않는다.

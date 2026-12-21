# 4-2 · 내 서버에 아무나 못 들어오게 문단속하기

[요구사항 수행 내역서](docs/worklog.md) · [변경 전 복구 계획](docs/rollback.md)

Ubuntu 24.04 전용 Docker 컨테이너에서 실제 수행했습니다. 일반 계정 learner로 작업하고 필요한 명령에 sudo를 사용했습니다. 제공된 x86 실행 파일은 수정하지 않았으며 키·실행 파일은 저장소에 포함하지 않습니다.

## 재현 순서

Windows 호스트의 SSH·방화벽은 변경하지 않습니다. 아래 생성 명령의 포트는 루프백에만 연결합니다.

```powershell
docker run -d --name codyssey-4-2 --cap-add NET_ADMIN -p 127.0.0.1:20022:20022 -p 127.0.0.1:15034:15034 ubuntu:24.04 sleep infinity
docker exec codyssey-4-2 bash -lc 'apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y sudo openssh-server ufw acl iproute2 procps curl'
docker exec codyssey-4-2 useradd -m -s /bin/bash learner
# 부트스트랩에서 learner에 실습용 sudo 권한을 부여한 뒤 아래 단계는 learner로 실행
docker cp <공식제공파일>/agent-app-linux-x86 codyssey-4-2:/tmp/agent-app-linux-x86
docker cp 4-2/scripts/configure.sh codyssey-4-2:/tmp/configure.sh
docker exec -u learner codyssey-4-2 bash /tmp/configure.sh
docker cp 4-2/scripts/verify.sh codyssey-4-2:/tmp/verify.sh
docker exec -u learner codyssey-4-2 bash /tmp/verify.sh
```

`configure.sh`는 새 컨테이너 전용 1회 설정 스크립트입니다. 기존 서버에 그대로 실행하지 않습니다.
컨테이너는 systemd를 실행하지 않으므로 재시작 시 `sudo /usr/sbin/sshd`와 `sudo ufw --force enable`을 실행한 후 검증합니다.
실습 검증 후 CPU·메모리 부하를 발생시키는 제공 프로그램을 멈추기 위해 컨테이너를 pause했습니다. 다시 확인하려면 `docker unpause codyssey-4-2` 후 검증합니다. 설정과 원문 증빙은 보존합니다.

2026-12-21: 기능 요구사항과 보너스 실습 검증 완료. 코디세이 평가/최종 완료 여부는 평가 기록을 별도로 확인해야 합니다.

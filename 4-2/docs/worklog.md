# 4-2 요구사항 수행 내역서

수행일: 2026-12-21 KST. Ubuntu 24.04 x86_64, Docker Desktop Linux 컨테이너 `codyssey-4-2`.
실습 계정 `learner`는 agent-common/agent-core에 속하지 않습니다. 이미지 준비·패키지 설치·learner 생성만 부트스트랩 권한으로 수행했고, 이후 설정과 검증은 learner 및 sudo로 수행했습니다.

## 실제 작업 순서와 복구 계획

1. [변경 전 복구 계획](rollback.md)을 먼저 기록하고 `docker exec` 콘솔을 확보했습니다.
2. 새 컨테이너에 NET_ADMIN과 루프백 포트 매핑 두 개를 설정하고 필요한 패키지를 설치했습니다.
3. SSH 설정을 백업하고 UFW 허용 규칙 두 개를 먼저 넣은 다음 기본 차단 정책·방화벽을 켰습니다.
4. SSH 20022·root 원격 차단·공개키 인증을 설정하고 `sshd -t` 이후 sshd를 시작했습니다. 별도 새 SSH 연결로 learner 로그인을 확인했습니다.
5. 역할 계정·그룹·sudoers·디렉토리·ACL·환경변수를 구성하고 시험 키 파일을 생성했습니다. 키 값 출력과 명령 추적은 하지 않았습니다.
6. [설정 스크립트](../scripts/configure.sh), [검증 스크립트](../scripts/verify.sh)를 실제 실행했습니다. 첫 검증의 일반 계정 stat 권한 오류를 sudo stat으로 수정했고 Windows 줄바꿈 오류를 LF로 정리했습니다.
7. 제공 앱을 agent-admin으로 직접 실행해 점검 5개·READY·15034 리슨·활성 프로세스 2개를 확인했습니다.
8. [보너스 스크립트](../scripts/bonus.sh)로 방화벽 허용 규칙과 테스터 ACL을 제거했다가 재적용했습니다.
9. 재시작 후 이전 프로세스 잔재를 정리했습니다. systemd 없는 컨테이너에서는 UFW가 자동 적용되지 않음을 발견해 `sudo ufw --force enable`로 재활성화한 뒤 최종 검증을 통과했습니다.
10. 검증 후 제공 앱의 부하를 정지하려고 컨테이너를 pause했습니다. 최종 검증 당시의 상태를 원문에 보존합니다.

## 점검 표

아래 통과는 실제 원문 [verification.txt](verification.txt)에 근거합니다.

| 항목 | 확인 명령어 | 결과 |
|---|---|---|
| [x] 일반 계정, 역할 그룹과 분리 | `id` | learner, agent 그룹 없음 |
| [x] SSH 문법·포트·root 차단 | `sudo /usr/sbin/sshd -t`; `sudo /usr/sbin/sshd -T` | 문법 정상, port 20022, permitrootlogin no |
| [x] SSH 리슨·새 접속 | `ss -tlnH`; `ssh -i ~/.ssh/lab_access -p 20022 learner@127.0.0.1 id` | 20022 리슨, learner로 새 연결 성공 |
| [x] 방화벽 활성, 허용 포트 두 개 | `sudo ufw status verbose` | active, deny incoming, 20022/tcp·15034/tcp만 허용; v4/v6 쌍 |
| [x] 3계정·2그룹 | `id agent-admin`; `id agent-dev`; `id agent-test` | 모두 common, admin/dev만 core |
| [x] 제한 sudo·문법 | `sudo visudo -cf /etc/sudoers.d/agent-status`; `sudo -u agent-admin sudo -n -l` | parsed OK, ufw status 한 명령만 NOPASSWD |
| [x] 공용 디렉토리 읽기·개발자 쓰기 | `sudo -u agent-dev touch .../upload_files/dev.txt`; `sudo -u agent-test ls .../upload_files` | 생성·목록 조회 성공 |
| [x] 테스터 읽기 전용·기본 ACL | `getfacl .../upload_files`; `sudo -u agent-test touch .../forbidden.txt` | user/default agent-test r-x, 생성 Permission denied |
| [x] 키·로그 core 제한 | `ls -ld .../api_keys /var/log/agent-app`; `sudo stat -c '%a %U %G %n' .../secret.key` | 디렉토리 2770 core, 키 640 core |
| [x] 비핵심 계정 거부 | `sudo -u agent-test cat .../secret.key`; `sudo -u agent-test ls /var/log/agent-app` | 둘 다 Permission denied |
| [x] 새 셸 환경변수 | `sudo -iu agent-admin env` | 절대 경로 3종과 AGENT_PORT=15034 |
| [x] 제공 앱 일반 계정 실행 | `sudo -iu agent-admin bash -c 'nohup "$AGENT_HOME/agent-app-linux-x86" ... &'` | 1~5/5 OK, Agent READY |
| [x] 앱 프로세스 2개·리슨 | `ps -u agent-admin -o user,pid,ppid,comm,args`; `pgrep -u agent-admin -f '^/home/agent-admin/agent-app/agent-app-linux-x86$'`; `ss -tlnH` | PID 85/87, 수 2, 0.0.0.0:15034 |

## 선택 이유와 학습 설명

Ubuntu 컨테이너에서 규칙 두 개를 쉽게 읽고 확인할 수 있는 UFW를 선택했습니다. firewalld는 설치하지 않았습니다. 방화벽은 불필요한 인바운드를 차단하며 포트 변경 자체를 인증 대책으로 생각하지 않습니다. root 직접 로그인을 막고 일반 계정에서 필요한 명령에만 sudo를 부여하면 무차별 대입에 노출되는 관리자 계정을 줄일 수 있습니다.

agent-test도 공용 그룹에 속하므로 그룹의 rwx만으로 이 계정 하나의 쓰기 권한을 뺄 수 없습니다. 이름 있는 사용자 ACL `agent-test:r-x`가 이 예외를 표현하고, default ACL은 새 파일·디렉토리의 상속에 사용됩니다. 일반 파일에 실행 비트가 없으면 ACL mask가 실행 권한을 제한합니다. 키 파일은 640, 키·로그 디렉토리는 core 그룹으로 제한했습니다.

절대 경로는 실행 위치가 바뀌어도 같은 자료를 가리키게 합니다. AGENT_KEY_PATH는 파일이 아니라 api_keys 디렉토리입니다. `/etc/profile.d/agent.sh`를 통해 새 로그인 셸에서도 네 변수를 읽습니다. 변수를 고정하지 않으면 다른 셸·작업 디렉토리에서 다른 경로나 기본 포트를 사용할 수 있습니다.

키 값은 인증에 쓰이는 정보이므로 실행 로그·수행 내역서·Git 기록에 넣지 않았습니다. 시험 키는 제공 앱이 요구하는 값으로 컨테이너 안에서만 생성했습니다. 키를 읽는 성공 검증은 `test -r`로 하고 실제 내용을 출력하지 않았습니다. 공식 실행 파일은 다운로드한 그대로 설치했으며 소스를 바꾸지 않았습니다.

## 보너스 되돌리기 비교

| 대상 | 되돌리기 | 재적용 |
|---|---|---|
| 20022/tcp | `sudo ufw --force delete allow 20022/tcp` | `sudo ufw allow 20022/tcp` |
| 15034/tcp | `sudo ufw --force delete allow 15034/tcp` | `sudo ufw allow 15034/tcp` |
| 테스터 ACL | `sudo setfacl -x u:agent-test,d:u:agent-test /home/agent-admin/agent-app/upload_files` | `sudo setfacl -m u:agent-test:r-x,d:u:agent-test:r-x /home/agent-admin/agent-app/upload_files` |

실제 두 시점 출력은 [bonus-verification.txt](bonus-verification.txt)에 있습니다. 규칙 제거 후 UFW active 상태에 허용 포트가 없고, ACL 제거 후 tester 파일 생성이 성공했습니다. 재적용 후 포트 두 개와 ACL이 돌아왔고 tester 파일 생성은 다시 거부됐습니다. SSH 포트는 되돌리지 않았습니다.

## 실제 원문

아래에는 최종 검증 출력과 보너스 출력을 가공 없이 코드 블록으로 포함합니다. 명령 경로의 `...` 축약은 위 점검 표에만 사용했고 원문에는 전체 경로가 있습니다.

### verification.txt

```text
+ id
uid=1001(learner) gid=1001(learner) groups=1001(learner)
+ sudo /usr/sbin/sshd -t
+ sudo /usr/sbin/sshd -T
+ grep -E '^port |^permitrootlogin |^passwordauthentication '
port 20022
permitrootlogin no
passwordauthentication no
+ ss -tlnH
+ grep 20022
+ ssh -o StrictHostKeyChecking=accept-new -i /home/learner/.ssh/lab_access -p 20022 learner@127.0.0.1 id
LISTEN 0      128    0.0.0.0:20022 0.0.0.0:*
LISTEN 0      128       [::]:20022    [::]:*
uid=1001(learner) gid=1001(learner) groups=1001(learner)
+ sudo ufw status verbose
Status: active
Logging: on (low)
Default: deny (incoming), allow (outgoing), deny (routed)
New profiles: skip

To                         Action      From
--                         ------      ----
20022/tcp                  ALLOW IN    Anywhere                  
15034/tcp                  ALLOW IN    Anywhere                  
20022/tcp (v6)             ALLOW IN    Anywhere (v6)             
15034/tcp (v6)             ALLOW IN    Anywhere (v6)             

+ sudo ufw status
+ grep -q 'Status: active'
+ id agent-admin
uid=1002(agent-admin) gid=1004(agent-admin) groups=1004(agent-admin),1002(agent-common),1003(agent-core)
+ id agent-dev
uid=1003(agent-dev) gid=1005(agent-dev) groups=1005(agent-dev),1002(agent-common),1003(agent-core)
+ id agent-test
+ sudo visudo -cf /etc/sudoers.d/agent-status
uid=1004(agent-test) gid=1006(agent-test) groups=1006(agent-test),1002(agent-common)
/etc/sudoers.d/agent-status: parsed OK
+ sudo -u agent-admin sudo -n /usr/sbin/ufw status
Status: active

To                         Action      From
--                         ------      ----
20022/tcp                  ALLOW       Anywhere                  
15034/tcp                  ALLOW       Anywhere                  
20022/tcp (v6)             ALLOW       Anywhere (v6)             
15034/tcp (v6)             ALLOW       Anywhere (v6)             

+ sudo -u agent-admin sudo -n -l
Matching Defaults entries for agent-admin on 3cac084c1b66:
    env_reset, mail_badpass, secure_path=/usr/local/sbin\:/usr/local/bin\:/usr/sbin\:/usr/bin\:/sbin\:/bin\:/snap/bin, use_pty

User agent-admin may run the following commands on 3cac084c1b66:
+ ls -ld /home/agent-admin /home/agent-admin/agent-app/upload_files /home/agent-admin/agent-app/api_keys /var/log/agent-app
    (root) NOPASSWD: /usr/sbin/ufw status
+ getfacl /home/agent-admin/agent-app/upload_files
drwxr-x--x  3 agent-admin agent-admin  4096 Dec 21 07:27 /home/agent-admin
drwxrws---  2 agent-admin agent-core   4096 Dec 21 07:27 /home/agent-admin/agent-app/api_keys
drwxrws---+ 2 agent-admin agent-common 4096 Dec 21 07:30 /home/agent-admin/agent-app/upload_files
drwxrws---  2 agent-admin agent-core   4096 Dec 21 07:28 /var/log/agent-app
getfacl: Removing leading '/' from absolute path names
+ sudo -u agent-dev touch /home/agent-admin/agent-app/upload_files/dev.txt
# file: home/agent-admin/agent-app/upload_files
# owner: agent-admin
# group: agent-common
# flags: -s-
user::rwx
user:agent-test:r-x
group::rwx
mask::rwx
other::---
default:user::rwx
default:user:agent-test:r-x
default:group::rwx
default:mask::rwx
default:other::---

+ sudo -u agent-test ls /home/agent-admin/agent-app/upload_files
dev.txt
+ sudo -u agent-test touch /home/agent-admin/agent-app/upload_files/forbidden.txt
touch: cannot touch '/home/agent-admin/agent-app/upload_files/forbidden.txt': Permission denied
PASS: tester write denied
+ echo 'PASS: tester write denied'
+ sudo -u agent-test cat /home/agent-admin/agent-app/api_keys/secret.key
cat: /home/agent-admin/agent-app/api_keys/secret.key: Permission denied
PASS: tester key read denied
+ echo 'PASS: tester key read denied'
+ sudo -u agent-test ls /var/log/agent-app
ls: cannot open directory '/var/log/agent-app': Permission denied
+ echo 'PASS: tester log directory denied'
+ sudo -u agent-dev test -r /home/agent-admin/agent-app/api_keys/secret.key
PASS: tester log directory denied
+ sudo -u agent-dev test -w /var/log/agent-app
+ sudo stat -c '%a %U %G %n' /home/agent-admin/agent-app/api_keys/secret.key
640 agent-admin agent-core /home/agent-admin/agent-app/api_keys/secret.key
+ sudo -iu agent-admin env
+ grep '^AGENT_'
AGENT_UPLOAD_DIR=/home/agent-admin/agent-app/upload_files
AGENT_PORT=15034
AGENT_KEY_PATH=/home/agent-admin/agent-app/api_keys
AGENT_HOME=/home/agent-admin/agent-app
+ pgrep -u agent-admin -f '^/home/agent-admin/agent-app/agent-app-linux-x86$'
+ sleep 3
+ sudo -u agent-admin cat /home/agent-admin/agent-app/boot.log
>>> Starting Agent Boot Sequence...
[1/5] Checking User Account               [OK]
   ... Running as service user 'agent-admin' (uid=1002)
[2/5] Verifying Environment Variables     [OK]
   ... All required Envs correct
[3/5] Checking Required Files             [OK]
   ... Verified 'secret.key' with correct key string.
[4/5] Checking Port Availability          [OK]
   ... Port 15034 is available.
[5/5] Verifying Log Permission            [OK]
   ... Log directory is writable: /var/log/agent-app
------------------------------------------------------------
All Boot Checks Passed!
Agent READY
2026-12-21 07:31:02,994 [INFO] [SafetyGuard] Process priority lowered (nice=10).
2026-12-21 07:31:02,994 [INFO] Agent listening at port 15034
2026-12-21 07:31:02,994 [INFO] === Agent Worker Started ===
2026-12-21 07:31:02,994 [INFO]    > Cycle: 0 -> 256MB/Lv10 -> 0
2026-12-21 07:31:02,994 [INFO] --- Step Info: Mode=UP, CPU Lv=1, Mem=0MB ---
2026-12-21 07:31:03,009 [INFO] [Memory] Increasing... (+25 MB) Total: 25 MB
+ ps -u agent-admin -o user,pid,ppid,comm,args
2026-12-21 07:31:03,009 [INFO] [CPU] Occupy core for 1s (Level 1)
2026-12-21 07:31:05,016 [INFO] --- Step Info: Mode=UP, CPU Lv=2, Mem=25MB ---
2026-12-21 07:31:05,040 [INFO] [Memory] Increasing... (+25 MB) Total: 50 MB
2026-12-21 07:31:05,040 [INFO] [CPU] Occupy core for 2s (Level 2)
2026-12-21 07:31:08,045 [INFO] --- Step Info: Mode=UP, CPU Lv=3, Mem=50MB ---
2026-12-21 07:31:08,060 [INFO] [Memory] Increasing... (+25 MB) Total: 75 MB
2026-12-21 07:31:08,061 [INFO] [CPU] Occupy core for 3s (Level 3)
2026-12-21 07:31:12,067 [INFO] --- Step Info: Mode=UP, CPU Lv=4, Mem=75MB ---
2026-12-21 07:31:12,118 [INFO] [Memory] Increasing... (+25 MB) Total: 100 MB
2026-12-21 07:31:12,118 [INFO] [CPU] Occupy core for 4s (Level 4)
2026-12-21 07:31:17,124 [INFO] --- Step Info: Mode=UP, CPU Lv=5, Mem=100MB ---
2026-12-21 07:31:17,146 [INFO] [Memory] Increasing... (+25 MB) Total: 125 MB
2026-12-21 07:31:17,146 [INFO] [CPU] Occupy core for 5s (Level 5)
2026-12-21 07:31:23,153 [INFO] --- Step Info: Mode=UP, CPU Lv=6, Mem=125MB ---
2026-12-21 07:31:23,184 [INFO] [Memory] Increasing... (+25 MB) Total: 150 MB
2026-12-21 07:31:23,184 [INFO] [CPU] Occupy core for 5s (Level 6)
USER         PID    PPID COMMAND         COMMAND
agent-a+      85       1 agent-app-linux /home/agent-admin/agent-app/agent-app-linux-x86
agent-a+      87      85 agent-app-linux /home/agent-admin/agent-app/agent-app-linux-x86
++ pgrep -u agent-admin -f '^/home/agent-admin/agent-app/agent-app-linux-x86$'
++ wc -l
+ test 2 -eq 2
+ ss -tlnH
+ grep 0.0.0.0:15034
LISTEN 0      1      0.0.0.0:15034 0.0.0.0:*

```

### bonus-verification.txt

```text
+ sudo ufw --force delete allow 20022/tcp
Rule deleted
Rule deleted (v6)
+ sudo ufw --force delete allow 15034/tcp
Rule deleted
Rule deleted (v6)
+ sudo ufw status verbose
Status: active
Logging: on (low)
Default: deny (incoming), allow (outgoing), deny (routed)
New profiles: skip
+ sudo setfacl -x u:agent-test,d:u:agent-test /home/agent-admin/agent-app/upload_files
+ getfacl /home/agent-admin/agent-app/upload_files
getfacl: Removing leading '/' from absolute path names
+ sudo -u agent-test touch /home/agent-admin/agent-app/upload_files/bonus-write.txt
# file: home/agent-admin/agent-app/upload_files
# owner: agent-admin
# group: agent-common
# flags: -s-
user::rwx
group::rwx
mask::rwx
other::---
default:user::rwx
default:group::rwx
default:mask::rwx
default:other::---

+ sudo -u agent-test rm /home/agent-admin/agent-app/upload_files/bonus-write.txt
+ sudo ufw allow 20022/tcp
Rule added
Rule added (v6)
+ sudo ufw allow 15034/tcp
Rule added
Rule added (v6)
+ sudo setfacl -m u:agent-test:r-x,d:u:agent-test:r-x /home/agent-admin/agent-app/upload_files
+ sudo ufw status verbose
Status: active
Logging: on (low)
Default: deny (incoming), allow (outgoing), deny (routed)
New profiles: skip

To                         Action      From
--                         ------      ----
20022/tcp                  ALLOW IN    Anywhere                  
15034/tcp                  ALLOW IN    Anywhere                  
20022/tcp (v6)             ALLOW IN    Anywhere (v6)             
15034/tcp (v6)             ALLOW IN    Anywhere (v6)             

+ getfacl /home/agent-admin/agent-app/upload_files
getfacl: Removing leading '/' from absolute path names
# file: home/agent-admin/agent-app/upload_files
# owner: agent-admin
# group: agent-common
# flags: -s-
user::rwx
user:agent-test:r-x
group::rwx
mask::rwx
other::---
default:user::rwx
default:user:agent-test:r-x
default:group::rwx
default:mask::rwx
default:other::---

+ sudo -u agent-test touch /home/agent-admin/agent-app/upload_files/forbidden.txt
touch: cannot touch '/home/agent-admin/agent-app/upload_files/forbidden.txt': Permission denied
PASS: read-only ACL restored
+ echo 'PASS: read-only ACL restored'
+ ss -tlnH
+ grep 20022
LISTEN 0      128    0.0.0.0:20022 0.0.0.0:*
LISTEN 0      128       [::]:20022    [::]:*

```

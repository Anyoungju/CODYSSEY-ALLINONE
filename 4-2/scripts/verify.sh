#!/usr/bin/env bash
set -euo pipefail
test "$(id -un)" = learner
set -x
id
sudo /usr/sbin/sshd -t
sudo /usr/sbin/sshd -T | grep -E '^port |^permitrootlogin |^passwordauthentication '
ss -tlnH | grep 20022
ssh -o StrictHostKeyChecking=accept-new -i ~/.ssh/lab_access -p 20022 learner@127.0.0.1 id
sudo ufw status verbose
sudo ufw status | grep -q 'Status: active'
id agent-admin
id agent-dev
id agent-test
sudo visudo -cf /etc/sudoers.d/agent-status
sudo -u agent-admin sudo -n /usr/sbin/ufw status
sudo -u agent-admin sudo -n -l
ls -ld /home/agent-admin /home/agent-admin/agent-app/{upload_files,api_keys} /var/log/agent-app
getfacl /home/agent-admin/agent-app/upload_files
sudo -u agent-dev touch /home/agent-admin/agent-app/upload_files/dev.txt
sudo -u agent-test ls /home/agent-admin/agent-app/upload_files
if sudo -u agent-test touch /home/agent-admin/agent-app/upload_files/forbidden.txt; then exit 1; else echo 'PASS: tester write denied'; fi
if sudo -u agent-test cat /home/agent-admin/agent-app/api_keys/secret.key; then exit 1; else echo 'PASS: tester key read denied'; fi
if sudo -u agent-test ls /var/log/agent-app; then exit 1; else echo 'PASS: tester log directory denied'; fi
sudo -u agent-dev test -r /home/agent-admin/agent-app/api_keys/secret.key
sudo -u agent-dev test -w /var/log/agent-app
sudo stat -c '%a %U %G %n' /home/agent-admin/agent-app/api_keys/secret.key
sudo -iu agent-admin env | grep '^AGENT_'
if ! pgrep -u agent-admin -f '^/home/agent-admin/agent-app/agent-app-linux-x86$' >/dev/null; then
    sudo -iu agent-admin bash -c 'nohup "$AGENT_HOME/agent-app-linux-x86" > "$AGENT_HOME/boot.log" 2>&1 < /dev/null &'
fi
sleep 3
sudo -u agent-admin cat /home/agent-admin/agent-app/boot.log
ps -u agent-admin -o user,pid,ppid,comm,args
test "$(pgrep -u agent-admin -f '^/home/agent-admin/agent-app/agent-app-linux-x86$' | wc -l)" -eq 2
ss -tlnH | grep '0.0.0.0:15034'

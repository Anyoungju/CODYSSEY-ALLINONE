#!/usr/bin/env bash
set -euo pipefail
test "$(id -un)" = learner
set -x
sudo ufw --force delete allow 20022/tcp
sudo ufw --force delete allow 15034/tcp
sudo ufw status verbose
sudo setfacl -x u:agent-test,d:u:agent-test /home/agent-admin/agent-app/upload_files
getfacl /home/agent-admin/agent-app/upload_files
sudo -u agent-test touch /home/agent-admin/agent-app/upload_files/bonus-write.txt
sudo -u agent-test rm /home/agent-admin/agent-app/upload_files/bonus-write.txt
sudo ufw allow 20022/tcp
sudo ufw allow 15034/tcp
sudo setfacl -m u:agent-test:r-x,d:u:agent-test:r-x /home/agent-admin/agent-app/upload_files
sudo ufw status verbose
getfacl /home/agent-admin/agent-app/upload_files
if sudo -u agent-test touch /home/agent-admin/agent-app/upload_files/forbidden.txt; then exit 1; else echo 'PASS: read-only ACL restored'; fi
ss -tlnH | grep 20022

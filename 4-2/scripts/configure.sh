#!/usr/bin/env bash
# Run only in the dedicated Ubuntu lab as learner, after reading rollback.md.
set -euo pipefail
test "$(id -u)" != 0
test "$(id -un)" = learner
set -x
sudo cp -an /etc/ssh/sshd_config /etc/ssh/sshd_config.before-agent
sudo mkdir -p /run/sshd
sudo ufw allow 20022/tcp
sudo ufw allow 15034/tcp
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw --force enable
printf 'Port 20022\nPermitRootLogin no\nPasswordAuthentication no\nPubkeyAuthentication yes\n' | sudo tee /etc/ssh/sshd_config.d/00-agent.conf
sudo /usr/sbin/sshd -t
sudo /usr/sbin/sshd
sudo groupadd agent-common
sudo groupadd agent-core
for user in agent-admin agent-dev agent-test; do
    sudo useradd -m -s /bin/bash -G agent-common "$user"
done
sudo usermod -aG agent-core agent-admin
sudo usermod -aG agent-core agent-dev
printf 'agent-admin ALL=(root) NOPASSWD: /usr/sbin/ufw status\n' | sudo tee /etc/sudoers.d/agent-status
sudo chmod 440 /etc/sudoers.d/agent-status
sudo visudo -cf /etc/sudoers.d/agent-status
sudo chmod 751 /home/agent-admin
sudo install -d -m 755 -o agent-admin -g agent-common /home/agent-admin/agent-app
sudo install -d -m 2770 -o agent-admin -g agent-common /home/agent-admin/agent-app/upload_files
sudo install -d -m 2770 -o agent-admin -g agent-core /home/agent-admin/agent-app/api_keys /var/log/agent-app
sudo setfacl -m u:agent-test:r-x,d:u::rwx,d:u:agent-test:r-x,d:g::rwx,d:m::rwx,d:o::--- /home/agent-admin/agent-app/upload_files
cat <<'ENV' | sudo tee /etc/profile.d/agent.sh
export AGENT_HOME=/home/agent-admin/agent-app
export AGENT_PORT=15034
export AGENT_UPLOAD_DIR=/home/agent-admin/agent-app/upload_files
export AGENT_KEY_PATH=/home/agent-admin/agent-app/api_keys
ENV
# Never trace or print the key value. The provided app requires this test value.
set +x
read -r -s -p 'Provided application test key: ' agent_test_key
printf '%s\n' "$agent_test_key" | sudo -u agent-admin bash -c 'umask 027; cat > /home/agent-admin/agent-app/api_keys/secret.key'
unset agent_test_key
set -x
sudo chgrp agent-core /home/agent-admin/agent-app/api_keys/secret.key
sudo chmod 640 /home/agent-admin/agent-app/api_keys/secret.key
sudo install -m 755 -o agent-admin -g agent-core /tmp/agent-app-linux-x86 /home/agent-admin/agent-app/agent-app-linux-x86
mkdir -p ~/.ssh
chmod 700 ~/.ssh
ssh-keygen -q -t ed25519 -N '' -f ~/.ssh/lab_access
cat ~/.ssh/lab_access.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
ssh -o StrictHostKeyChecking=accept-new -i ~/.ssh/lab_access -p 20022 learner@127.0.0.1 id

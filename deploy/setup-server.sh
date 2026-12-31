#!/usr/bin/env bash
# Run once on each server (QA and production) as a sudo user.
# Usage: ./setup-server.sh qa|prod
set -euo pipefail
ENV_SHORT="${1:?usage: setup-server.sh qa|prod}"
sudo apt-get update -y
command -v docker >/dev/null || curl -fsSL https://get.docker.com | sudo sh
# AWS CLI for the S3 sync done from the server with the EC2 instance role (UT-151).
# The instance must have the IAM role LabInstanceProfile attached (EC2 > Actions > Security > Modify IAM role).
command -v aws >/dev/null || sudo snap install aws-cli --classic
sudo usermod -aG docker "$USER"
sudo mkdir -p /opt/uce-trade && sudo chown "$USER" /opt/uce-trade
cd /opt/uce-trade
# Copy these files from the repo's deploy/ folder before running the stack:
for f in docker-compose.yml "docker-compose.$ENV_SHORT.yml"; do
  [[ -f "$f" ]] || echo "MISSING: /opt/uce-trade/$f  (scp it from deploy/)"
done
[[ -f .env ]] || echo "MISSING: /opt/uce-trade/.env  (copy deploy/.env.$ENV_SHORT.example and fill it in)"
echo "Log out and back in so the docker group applies, then run: docker ps"

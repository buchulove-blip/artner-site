#!/usr/bin/env bash
# 홈페이지 최초 1회 설정 (LMS 서버에 함께 설치) — deploy-site.ps1 -Setup 이 실행
set -euo pipefail
PORT=8080
mkdir -p /srv/artner-site/www
cp /tmp/artner-site-setup/nginx-artner-site.conf /etc/nginx/conf.d/artner-site.conf

# SELinux: nginx가 /srv/artner-site 파일을 읽고 8080번을 쓰도록 허용
if command -v getenforce >/dev/null && [ "$(getenforce)" != Disabled ]; then
  command -v semanage >/dev/null || dnf install -y policycoreutils-python-utils
  semanage fcontext -a -t httpd_sys_content_t '/srv/artner-site(/.*)?' 2>/dev/null || semanage fcontext -m -t httpd_sys_content_t '/srv/artner-site(/.*)?'
  restorecon -R /srv/artner-site
  semanage port -a -t http_port_t -p tcp $PORT 2>/dev/null || semanage port -m -t http_port_t -p tcp $PORT
fi

# 서버 방화벽 (켜져 있을 때만)
if systemctl is-active --quiet firewalld; then
  firewall-cmd --permanent --add-port=$PORT/tcp && firewall-cmd --reload
fi

nginx -t
systemctl reload nginx
rm -rf /tmp/artner-site-setup
echo "홈페이지 설정 완료 (포트 $PORT)"

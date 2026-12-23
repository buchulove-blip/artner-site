#!/usr/bin/env bash
# 홈페이지 최초 1회 설정 (LMS 서버에 함께 설치) — deploy-site.ps1 -Setup 이 실행
#  - 80번(LMS server 블록)에 /homepage/ · /homepage/admin/ · /homepage-api/ 추가
#  - 8080번 홈페이지 전용 server 블록 (네트워크에서 8080이 열리면 함께 사용 가능)
set -euo pipefail
PORT=8080
LMS_CONF=/etc/nginx/conf.d/artner-lms.conf
SRC=/tmp/artner-site-setup
mkdir -p /srv/artner-site/www /srv/artner-admin/web
cp "$SRC/nginx-artner-site.conf" /etc/nginx/conf.d/artner-site.conf
mkdir -p /etc/nginx/artner-homepage
cp "$SRC/nginx-homepage.locations" /etc/nginx/artner-homepage/locations.conf
rm -f /etc/nginx/artner-homepage.locations

# 관리자 허용 IP: 처음에는 지금 이 명령을 보낸 PC의 공인 IP만 허용 (이미 있으면 그대로)
ALLOW=/etc/nginx/artner-admin-allow.conf
if [ ! -f "$ALLOW" ]; then
  MYIP="${SSH_CLIENT%% *}"
  { echo "# 관리자 화면·대시보드 접속 허용 IP (한 줄에 하나, 바꾼 뒤 nginx -t && systemctl reload nginx)";
    [ -n "$MYIP" ] && echo "allow $MYIP;"; echo "deny all;"; } > "$ALLOW"
fi

# LMS server 블록 안에 include 한 줄 추가 (한 번만)
# (LMS 저장소의 nginx-artner.conf 에도 같은 줄이 들어 있어 LMS를 다시 설치해도 유지됨)
[ -f "$LMS_CONF" ] || { echo "LMS nginx 설정($LMS_CONF)이 없습니다 — 중단"; exit 1; }
if ! grep -q 'artner-homepage/\*.conf' "$LMS_CONF"; then
  cp "$LMS_CONF" "/root/artner-lms.conf.bak-$(date +%Y%m%d%H%M%S)"
  sed -i '0,/location \/ {/s//include \/etc\/nginx\/artner-homepage\/*.conf;\n\n    location \/ {/' "$LMS_CONF"
fi

# SELinux: nginx가 /srv/artner-site·/srv/artner-admin 파일을 읽고 8080번을 쓰도록 허용
if command -v getenforce >/dev/null && [ "$(getenforce)" != Disabled ]; then
  command -v semanage >/dev/null || dnf install -y policycoreutils-python-utils
  for d in /srv/artner-site /srv/artner-admin; do
    semanage fcontext -a -t httpd_sys_content_t "$d(/.*)?" 2>/dev/null || semanage fcontext -m -t httpd_sys_content_t "$d(/.*)?"
    restorecon -R "$d"
  done
  semanage port -a -t http_port_t -p tcp $PORT 2>/dev/null || semanage port -m -t http_port_t -p tcp $PORT
  setsebool -P httpd_can_network_connect 1
fi

# 서버 방화벽 (켜져 있을 때만)
if systemctl is-active --quiet firewalld; then
  firewall-cmd --permanent --add-port=$PORT/tcp && firewall-cmd --reload
fi

nginx -t
systemctl reload nginx

# 자동 반영: GitHub 에 올라온 수정을 1분 안에 서버에 반영 (파일 복사만)
command -v git >/dev/null || dnf install -y git
install -m 755 "$SRC/autodeploy.sh" /usr/local/bin/artner-autodeploy.sh
cp "$SRC/artner-autodeploy.service" "$SRC/artner-autodeploy.timer" /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now artner-autodeploy.timer >/dev/null 2>&1
# 비공개 artner-admin 저장소를 읽기 전용으로 받기 위한 배포 키
mkdir -p /root/.ssh && chmod 700 /root/.ssh
[ -f /root/.ssh/artner_admin_deploy ] || ssh-keygen -q -t ed25519 -N '' -C artner-lms-autodeploy -f /root/.ssh/artner_admin_deploy
rm -rf "$SRC"
echo ""
echo "자동 반영 켜짐 (1분마다) — 기록: tail /var/log/artner-autodeploy.log"
echo "▼ 아래 한 줄(공개 키)을 GitHub artner-admin > Settings > Deploy keys > Add deploy key 에 붙여넣기 (Allow write access 체크 안 함)"
cat /root/.ssh/artner_admin_deploy.pub
echo ""
echo "홈페이지 설정 완료 — 관리자 허용 IP: $(grep -c '^allow' $ALLOW)개 ($ALLOW)"

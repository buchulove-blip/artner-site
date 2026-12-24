#!/usr/bin/env bash
# 홈페이지 파일 교체 — deploy-site.ps1 이 매번 실행 (이전 버전 한 벌 보관)
set -euo pipefail
BASE=/srv/artner-site
rm -rf "$BASE/www.new"; mkdir -p "$BASE/www.new"
tar -xzf /tmp/artner-site.tgz -C "$BASE/www.new"
[ -f "$BASE/www.new/index.html" ] || { echo "index.html 없음 — 중단"; exit 1; }
rm -rf "$BASE/www.prev"
[ -d "$BASE/www" ] && mv "$BASE/www" "$BASE/www.prev"
mv "$BASE/www.new" "$BASE/www"
find "$BASE/www" -type d -exec chmod 755 {} +; find "$BASE/www" -type f -exec chmod 644 {} +
command -v restorecon >/dev/null && restorecon -R "$BASE" || true
rm -f /tmp/artner-site.tgz
# PC에서 올린 파일이 GitHub 최신본보다 오래됐을 수 있으므로, 반영 기록을 지우고 GitHub 최신본으로 바로 다시 반영
rm -f "$BASE/DEPLOYED"
if [ -x /usr/local/bin/artner-autodeploy.sh ]; then
  /usr/local/bin/artner-autodeploy.sh || true
  echo "GitHub 최신본 반영: $(cat "$BASE/www/version.txt" 2>/dev/null || echo '확인 실패 — /var/log/artner-autodeploy.log 확인')"
fi
curl -s -o /dev/null -w "홈페이지 응답: %{http_code}\n" http://127.0.0.1/homepage/

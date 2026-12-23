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
curl -s -o /dev/null -w "홈페이지 응답: %{http_code}\n" http://127.0.0.1/homepage/

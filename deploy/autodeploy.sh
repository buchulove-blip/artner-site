#!/usr/bin/env bash
# 자동 반영 — GitHub main 에 새 커밋이 있으면 서버에 반영 (systemd 타이머가 1분마다 실행, root)
# 파일만 복사합니다. 저장소 안의 스크립트는 실행하지 않습니다(nginx·설치 스크립트 변경은 PC에서 -Setup 으로).
#   홈페이지  : github.com/buchulove-blip/artner-site  (공개) → /srv/artner-site/www
#   관리자    : github.com/buchulove-blip/artner-admin (비공개, 읽기 전용 배포 키) → /srv/artner-admin/web, /opt/artner/server
# 기록: /var/log/artner-autodeploy.log   반영된 버전: http://<서버>/homepage/version.txt
set -uo pipefail
exec 9>/run/artner-autodeploy.lock; flock -n 9 || exit 0
LOG=/var/log/artner-autodeploy.log
log() { echo "$(date '+%F %T') $*" >> "$LOG"; }
KEY=/root/.ssh/artner_admin_deploy
export GIT_TERMINAL_PROMPT=0

fetch() {  # $1 저장소 주소, $2 폴더 → 새 커밋이면 0
  local url=$1 dir=$2 env=()
  if [ ! -d "$dir/.git" ]; then git clone -q --depth 30 --branch main "$url" "$dir" || return 2; fi
  git -C "$dir" fetch -q --depth 30 origin main || return 2
  git -C "$dir" reset -q --hard origin/main
}

swap() {  # $1 원본 폴더, $2 대상 폴더 (직전 버전 .prev 보관)
  local src=$1 dst=$2
  rm -rf "$dst.new"; mkdir -p "$dst.new"; cp -a "$src/." "$dst.new/"
  rm -rf "$dst.prev"; [ -d "$dst" ] && mv "$dst" "$dst.prev"; mv "$dst.new" "$dst"
  find "$dst" -type d -exec chmod 755 {} +; find "$dst" -type f -exec chmod 644 {} +
}

# ---- 홈페이지 ----
R=/srv/artner-site/repo
if fetch https://github.com/buchulove-blip/artner-site.git "$R"; then
  new=$(git -C "$R" rev-parse HEAD); cur=$(cat /srv/artner-site/DEPLOYED 2>/dev/null)
  if [ "$new" != "$cur" ]; then
    T=$(mktemp -d); tar -C "$R" --exclude=.git --exclude=deploy --exclude=.claude --exclude=README.md -cf - . | tar -C "$T" -xf -
    if [ -f "$T/index.html" ]; then
      echo "${new:0:7} $(git -C "$R" log -1 --format=%cd --date=format:'%F %T')" > "$T/version.txt"
      swap "$T" /srv/artner-site/www
      command -v restorecon >/dev/null && restorecon -R /srv/artner-site
      echo "$new" > /srv/artner-site/DEPLOYED; log "홈페이지 반영 ${new:0:7}"
    else log "홈페이지: index.html 없음 — 반영 안 함"; fi
    rm -rf "$T"
  fi
else log "홈페이지: GitHub 확인 실패"; fi

# ---- 관리자 (배포 키 등록·최초 설치가 끝난 뒤부터) ----
A=/opt/artner/src
if [ -f "$KEY" ] && [ -d /opt/artner/server/pb_data ]; then
  export GIT_SSH_COMMAND="ssh -i $KEY -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new"
  if fetch git@github.com:buchulove-blip/artner-admin.git "$A"; then
    new=$(git -C "$A" rev-parse HEAD); cur=$(cat /opt/artner/DEPLOYED 2>/dev/null)
    if [ "$new" != "$cur" ]; then
      swap "$A/admin" /srv/artner-admin/web
      command -v restorecon >/dev/null && restorecon -R /srv/artner-admin
      rm -rf /opt/artner/server/pb_hooks /opt/artner/server/pb_migrations
      cp -a "$A/server/pb_hooks" "$A/server/pb_migrations" /opt/artner/server/
      chown -R artner:artner /opt/artner/server
      systemctl restart artner-api
      echo "$new" > /opt/artner/DEPLOYED; log "관리자 반영 ${new:0:7}"
    fi
    rm -f /run/artner-admin-keywarn
  else
    [ -f /run/artner-admin-keywarn ] || log "관리자: GitHub 확인 실패 (배포 키가 artner-admin 저장소에 등록됐는지 확인)"
    touch /run/artner-admin-keywarn
  fi
fi
exit 0

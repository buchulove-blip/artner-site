# 아트너컨설팅 홈페이지 — PC에서 네이버 클라우드 서버(LMS와 같은 서버)로 올리기
#
# 최초 1회 (nginx 설정 + 파일 올리기) — 설정을 바꾼 뒤에도 -Setup 으로 다시 실행:
#   powershell -ExecutionPolicy Bypass -File deploy\deploy-site.ps1 -Server 211.233.211.66 -Key $env:USERPROFILE\.ssh\artner_lms -Setup
# 이후 홈페이지를 고쳤을 때 (git pull 후):
#   powershell -ExecutionPolicy Bypass -File deploy\deploy-site.ps1 -Server 211.233.211.66 -Key $env:USERPROFILE\.ssh\artner_lms
#
# LMS 배포에 쓰는 SSH 키(artner_lms)를 그대로 씁니다. LMS 프로그램·DB는 건드리지 않습니다.
param(
  [Parameter(Mandatory = $true)][string]$Server,
  [string]$User = 'root',
  [int]$Port = 22,
  [string]$Key = '',
  [switch]$Setup
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot          # artner-site 폴더
$tmp = Join-Path $env:TEMP 'artner-site-deploy'
New-Item -ItemType Directory -Force $tmp | Out-Null
$target = "$User@$Server"
$sshArgs = @('-p', $Port, '-o', 'StrictHostKeyChecking=accept-new'); if ($Key) { $sshArgs += @('-i', $Key) }
$scpArgs = @('-P', $Port, '-o', 'StrictHostKeyChecking=accept-new'); if ($Key) { $scpArgs += @('-i', $Key) }

function Send-Files([string[]]$files, [string]$dest) { & scp @scpArgs @files "${target}:$dest"; if ($LASTEXITCODE) { throw "파일 전송 실패" } }
function Invoke-Remote([string]$cmd) { & ssh @sshArgs $target $cmd; if ($LASTEXITCODE) { throw "서버 명령 실패: $cmd" } }

# 셸 스크립트·설정은 리눅스 줄바꿈(LF)으로 보내야 함
foreach ($f in 'site-setup.sh', 'site-install.sh', 'nginx-artner-site.conf', 'nginx-homepage.locations', 'autodeploy.sh', 'artner-autodeploy.service', 'artner-autodeploy.timer') {
  $t = [IO.File]::ReadAllText((Join-Path $PSScriptRoot $f)) -replace "`r`n", "`n"
  [IO.File]::WriteAllText((Join-Path $tmp $f), $t, (New-Object Text.UTF8Encoding($false)))
}

if ($Setup) {
  Write-Host '== 최초 설정 (nginx /homepage/ 경로·관리자 허용 IP·SELinux·방화벽·자동 반영)'
  Invoke-Remote 'mkdir -p /tmp/artner-site-setup'
  Send-Files @("$tmp\site-setup.sh", "$tmp\nginx-artner-site.conf", "$tmp\nginx-homepage.locations", "$tmp\autodeploy.sh", "$tmp\artner-autodeploy.service", "$tmp\artner-autodeploy.timer") '/tmp/artner-site-setup/'
  Invoke-Remote 'bash /tmp/artner-site-setup/site-setup.sh'
}

Write-Host '== 홈페이지 파일 묶기 (.git·deploy 제외)'
$tgz = Join-Path $tmp 'artner-site.tgz'
Remove-Item $tgz -ErrorAction SilentlyContinue
& tar -czf $tgz -C $root --exclude=.git --exclude=deploy --exclude=.claude --exclude=README.md .
if ($LASTEXITCODE) { throw '파일 묶기 실패' }

Write-Host '== 서버로 전송'
Send-Files @($tgz, "$tmp\site-install.sh") '/tmp/'
Write-Host '== 서버에서 교체'
Invoke-Remote 'bash /tmp/site-install.sh'
Write-Host ''
Write-Host "완료"
Write-Host "  고객 홈페이지 : http://${Server}/homepage/"
Write-Host "  관리자 화면   : http://${Server}/homepage/admin/  (허용 IP에서만, 관리자 서버 설치 후)"

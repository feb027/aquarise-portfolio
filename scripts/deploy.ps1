param(
  [switch]$Rollback,
  [switch]$SkipChecks,
  [string]$ServerHost = "aqua@100.67.221.11",
  [string]$RemoteBase = "/var/www/portfolio-final",
  [string]$SiteUrl = "https://febnawanfr.my.id"
)

$ErrorActionPreference = "Stop"

if ($Rollback) {
  Write-Host "[deploy] Rolling back to previous atomic release on $ServerHost..." -ForegroundColor Cyan
  $rollbackCmd = @"
set -e
CURRENT=`$(readlink -f $RemoteBase/current 2>/dev/null || true)
PREV=`$(ls -1dt $RemoteBase/releases/* | grep -v "^`${CURRENT}`$" | head -n 1)
if [ -z "`$PREV" ]; then
  echo "No previous release found to roll back to." >&2
  exit 1
fi
ln -sfn "`$PREV" $RemoteBase/current
echo "Rolled back current -> `$PREV"
"@
  ssh -o BatchMode=yes $ServerHost $rollbackCmd
  exit $LASTEXITCODE
}

if (-not $SkipChecks) {
  Write-Host "[deploy] Running unit tests, Astro check, and precompressed production build..." -ForegroundColor Cyan
  pnpm test
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  pnpm check
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

pnpm build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

pnpm verify
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$releaseId = Get-Date -Format "yyyyMMdd-HHmmss"
$tarPath = Join-Path $env:TEMP "portfolio-$releaseId.tar.gz"
$remoteTar = "/tmp/portfolio-$releaseId.tar.gz"

Write-Host "[deploy] Packing dist/ -> $releaseId ..." -ForegroundColor Cyan
tar -czf $tarPath -C "dist" .
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

try {
  Write-Host "[deploy] Uploading bundle via SSH key (no sudo password required)..." -ForegroundColor Cyan
  scp -o BatchMode=yes $tarPath "${ServerHost}:${remoteTar}"
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

  $remoteScript = @"
set -e
REL="$RemoteBase/releases/$releaseId"
mkdir -p "`$REL"
tar -xzf "$remoteTar" -C "`$REL"
chmod -R u=rwX,go=rX "`$REL"
ln -sfn "`$REL" "$RemoteBase/current"
rm -f "$remoteTar"
ls -1dt $RemoteBase/releases/* | tail -n +4 | xargs -r rm -rf
echo "Active release: `$(readlink -f $RemoteBase/current)"
echo "Retained releases: `$(ls -1 $RemoteBase/releases | tr '\n' ' ')"
"@
  ssh -o BatchMode=yes $ServerHost $remoteScript
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} finally {
  Remove-Item $tarPath -Force -ErrorAction SilentlyContinue
}

Write-Host "[deploy] Verifying live endpoints on $SiteUrl ..." -ForegroundColor Cyan
$checks = @("/", "/healthz", "/resume/", "/cv-febnawan.pdf", "/llms.txt", "/sitemap.xml", "/og/resume.png", "/og/work/mic-hp.png", "/work/mic-hp.md", "/notes/zero-mp3-web-audio.md")
foreach ($path in $checks) {
  $status = curl.exe -s -o NUL -w "%{http_code}" "$SiteUrl$path"
  if ($status -ne "200") {
    throw "Live verification failed for $path (expected 200, got $status)"
  }
  Write-Host "  [OK] 200 $path" -ForegroundColor Green
}

$status404 = curl.exe -s -o NUL -w "%{http_code}" "$SiteUrl/__verify-missing-404"
if ($status404 -ne "404") {
  throw "Live 404 check failed (expected 404, got $status404)"
}
Write-Host "  [OK] 404 /__verify-missing-404" -ForegroundColor Green
Write-Host "[deploy] Atomic zero-downtime deployment complete ($releaseId)." -ForegroundColor Green

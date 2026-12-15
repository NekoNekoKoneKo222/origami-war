$ErrorActionPreference = 'Stop'
$source = $PSScriptRoot
$repo = 'https://github.com/NekoNekoKoneKo222/origami-war.git'
$dest = Join-Path ([System.IO.Path]::GetTempPath()) ('mythic-arms-'+[Guid]::NewGuid().ToString('N'))
function Run-Git { & git @args; if ($LASTEXITCODE -ne 0) { throw "git failed ($LASTEXITCODE): $args" } }
try {
  Run-Git clone --branch main --single-branch $repo $dest
  Push-Location $dest
  try {
    $backup = 'backup-before-mythic-'+(Get-Date -Format 'yyyyMMdd-HHmmss')
    Run-Git push origin "HEAD:refs/heads/$backup"
    # Replace the previous game project directories; retain unrelated root metadata.
    $replace = @('src','assets','dist','server','scripts','pillowfort','tests')
    foreach ($item in $replace) {
      $target = Join-Path $dest $item
      if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Recurse -Force }
    }
    foreach ($item in @('index.html.gz','styles.css.gz','START_HOST.bat','GET_PUBLIC_HOST.ps1','PUBLISH_FUNNEL.bat','PUBLISH_WW.bat','STOP_FUNNEL.bat','STOP_WW.bat','GITHUB_UPDATE_JP.txt')) {
      $target = Join-Path $dest $item
      if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Force }
    }
    Get-ChildItem -LiteralPath $dest -File -Filter 'UPDATE_v*_JP.txt' | Remove-Item -Force
    foreach ($item in Get-ChildItem -LiteralPath $source -Force) {
      if ($item.Name -in @('.git','node_modules')) { continue }
      Copy-Item -LiteralPath $item.FullName -Destination $dest -Recurse -Force
    }
    Run-Git add -A
    # Ensure the prebuilt modular client is included (dist assets rebuilt on Render).
    Run-Git add -f dist/bundle.js dist/modules dist/touch-zoom.js dist/index.html dist/styles.css
    Run-Git status --short
    & git diff --cached --quiet
    if ($LASTEXITCODE -eq 0) { Write-Host 'No changes.'; return }
    if ($LASTEXITCODE -ne 1) { throw 'git diff failed' }
    Run-Git commit -m 'MYTHIC ARMS v1.3.0 urban legends online and iPad hotfix'
    Run-Git push origin HEAD:main
    Write-Host "SUCCESS: main updated. Backup: $backup" -ForegroundColor Green
  } finally { Pop-Location }
} catch {
  Write-Host $_ -ForegroundColor Red
  Write-Host "Working copy: $dest"
  exit 1
}

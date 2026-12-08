$ErrorActionPreference = 'Stop'
$repo = 'https://github.com/NekoNekoKoneKo222/origami-war.git'
$source = $PSScriptRoot
$dest = Join-Path ([System.IO.Path]::GetTempPath()) ('ipb-' + [guid]::NewGuid().ToString('N'))
function Git-Checked { & git @args; if ($LASTEXITCODE -ne 0) { throw ('git failed: ' + ($args -join ' ')) } }
Git-Checked clone --branch main $repo $dest
Push-Location $dest
try {
    Git-Checked rm -r --ignore-unmatch .
    Get-ChildItem -LiteralPath $source -Force | Where-Object { $_.Name -notin @('.git','node_modules','.env','update-github.ps1') } | ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination $dest -Recurse -Force }
    Git-Checked add -A
    Git-Checked diff --cached --stat
    Git-Checked commit -m 'Replace Origami War with Infinite Pixel Brawl Render edition'
    Git-Checked push origin main
    Write-Host 'GitHub updated. Render auto-deploy will use the new commit.' -ForegroundColor Green
} finally { Pop-Location }

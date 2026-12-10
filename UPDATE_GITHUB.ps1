# Run from the extracted update folder on a PC with Git installed and authenticated.
$ErrorActionPreference = 'Stop'
$repo = 'https://github.com/NekoNekoKoneKo222/origami-war.git'
$src = $PSScriptRoot
$target = Join-Path ([System.IO.Path]::GetTempPath()) ('pv-update-' + [guid]::NewGuid().ToString('N'))
function Git-Checked { & git @args; if ($LASTEXITCODE -ne 0) { throw "Git failed: $args" } }
Git-Checked clone --branch main --single-branch $repo $target
$backup = 'backup/pv-' + (Get-Date -Format 'yyyyMMdd-HHmmss')
Git-Checked -C $target push origin "HEAD:refs/heads/$backup"
# Overlay the merged game files; retain other repository files and history.
& robocopy $src $target /E /XD .git node_modules /XF *.log /NFL /NDL /NJH /NJS /NP
if ($LASTEXITCODE -ge 8) { throw 'Copy failed' }
Git-Checked -C $target add -A
Git-Checked -C $target status --short
Git-Checked -C $target commit -m 'Phantom Vessel v1.8.2: BATTERY & BUG FIX with online sync'
Git-Checked -C $target push origin HEAD:main
Write-Host "Updated main. Previous version preserved as $backup. Working clone: $target"

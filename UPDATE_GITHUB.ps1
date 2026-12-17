$ErrorActionPreference = 'Stop'
$repo = 'https://github.com/NekoNekoKoneKo222/origami-war.git'
$src = $PSScriptRoot
$target = Join-Path ([System.IO.Path]::GetTempPath()) ('pv-update-' + [guid]::NewGuid().ToString('N'))
function Git-Checked { & git @args; if ($LASTEXITCODE -ne 0) { throw "Git failed: $args" } }
try {
    Get-Command git -ErrorAction Stop | Out-Null
    Get-Command node -ErrorAction Stop | Out-Null
    Push-Location $src
    try {
        & node scripts/prepare-host.cjs
        if ($LASTEXITCODE -ne 0) { throw 'Host preparation failed' }
        & node tests/check-maps-and-guiding-light.cjs
        if ($LASTEXITCODE -ne 0) { throw 'Map/skill checks failed' }
        & node tests/check-volt.cjs
        if ($LASTEXITCODE -ne 0) { throw 'VOLT checks failed' }
        & node tests/check-lightbearer-guard.cjs
        if ($LASTEXITCODE -ne 0) { throw 'LIGHTBEARER guard checks failed' }
        & node tests/check-touch-zoom.cjs
        if ($LASTEXITCODE -ne 0) { throw 'Touch zoom checks failed' }
        & node tests/check-slime-balance.cjs
        if ($LASTEXITCODE -ne 0) { throw 'SLIME balance checks failed' }
        & node tests/check-bug.cjs
        if ($LASTEXITCODE -ne 0) { throw 'BUG checks failed' }
        & node tests/check-patch-broom-traps.cjs
        if ($LASTEXITCODE -ne 0) { throw 'PATCH/BROOM/MOUSETRAP checks failed' }
        & node tests/check-soul-customize.cjs
        if ($LASTEXITCODE -ne 0) { throw 'SOUL CUSTOMIZE checks failed' }
        & node tests/check-four-imaginations.cjs
        if ($LASTEXITCODE -ne 0) { throw 'FOUR IMAGINATIONS checks failed' }
        & node tests/check-volt-hud.cjs
        if ($LASTEXITCODE -ne 0) { throw 'VOLT HUD checks failed' }
        & node tests/check-low-latency.cjs
        if ($LASTEXITCODE -ne 0) { throw 'V3 snapshot checks failed' }
    } finally { Pop-Location }
    Git-Checked clone --branch main --single-branch $repo $target
    $backup = 'backup/pv-before-v1.18.1-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '-' + [guid]::NewGuid().ToString('N').Substring(0,6)
    Git-Checked -C $target push origin "HEAD:refs/heads/$backup"
    # Overlay only known project files; never delete unrelated repository content.
    foreach ($dir in @('assets','dist','pillowfort','scripts','server','src','tests')) {
        & robocopy (Join-Path $src $dir) (Join-Path $target $dir) /E /XD .git node_modules /XF *.log .env .env.* /NFL /NDL /NJH /NJS /NP
        if ($LASTEXITCODE -ge 8) { throw "Copy failed: $dir" }
    }
    foreach ($file in @('.gitignore','LICENSES.txt','README.md','index.html','styles.css','package.json','package-lock.json','tsconfig.json','render.yaml','START_HOST.bat','UPDATE_GITHUB.bat','UPDATE_GITHUB.ps1','UPDATE_v1.9.1_JP.txt','UPDATE_v1.10.0_JP.txt','UPDATE_v1.10.1_JP.txt','UPDATE_v1.10.2_JP.txt','UPDATE_v1.10.3_JP.txt','UPDATE_v1.10.4_JP.txt','UPDATE_v1.11.0_JP.txt','UPDATE_v1.12.0_JP.txt','UPDATE_v1.13.0_JP.txt','UPDATE_v1.14.0_JP.txt','UPDATE_v1.15.0_JP.txt','UPDATE_v1.15.1_JP.txt','UPDATE_v1.16.0_JP.txt','UPDATE_v1.16.1_JP.txt','UPDATE_v1.17.0_JP.txt','UPDATE_v1.18.0_JP.txt','UPDATE_v1.18.1_JP.txt','GITHUB_UPDATE_JP.txt')) {
        Copy-Item -LiteralPath (Join-Path $src $file) -Destination (Join-Path $target $file) -Force
    }
    Git-Checked -C $target add -A
    Git-Checked -C $target status --short
    & git -C $target diff --cached --quiet
    if ($LASTEXITCODE -eq 1) {
        Git-Checked -C $target commit -m 'Phantom Vessel v1.18.1: Low latency performance'
        Git-Checked -C $target push origin HEAD:main
    } elseif ($LASTEXITCODE -ne 0) { throw 'Git diff failed' }
    Write-Host "Update successful. Backup: $backup"
    Write-Host "Working clone: $target"
} catch {
    Write-Host "Update stopped: $_" -ForegroundColor Red
    Write-Host "Working clone (if created): $target"
    exit 1
}

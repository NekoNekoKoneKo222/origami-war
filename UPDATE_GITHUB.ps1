$ErrorActionPreference = 'Stop'
Write-Host "Target: https://github.com/NekoNekoKoneKo222/origami-war (main)"
Write-Host "This will replace the game served from the existing main branch."
Write-Host "The previous main will be saved in a backup branch. No force push."
$answer = Read-Host "Type YES to continue"
if ($answer -cne 'YES') { Write-Host 'Cancelled.'; exit 0 }
try {
    Get-Command node -ErrorAction Stop | Out-Null
    Get-Command git -ErrorAction Stop | Out-Null
    & node (Join-Path $PSScriptRoot 'scripts/update-github.cjs')
    if ($LASTEXITCODE -ne 0) { throw 'GitHub update failed. Check the messages above.' }
} catch {
    Write-Host "Update stopped: $_" -ForegroundColor Red
    exit 1
}

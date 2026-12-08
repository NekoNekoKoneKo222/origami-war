$ErrorActionPreference = 'Stop'
try {
  $t = Get-Command tailscale.exe -ErrorAction SilentlyContinue
  $exe = if ($t) { $t.Source } else { Join-Path $env:ProgramFiles 'Tailscale\tailscale.exe' }
  if (Test-Path $exe) {
    $j = & $exe status --json 2>$null | ConvertFrom-Json
    if ($j.Self.DNSName -and $j.BackendState -eq 'Running') { $j.Self.DNSName.TrimEnd('.') }
  }
} catch {}

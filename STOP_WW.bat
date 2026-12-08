@echo off
setlocal
set "TS=tailscale.exe"
where tailscale.exe >nul 2>&1 || set "TS=%ProgramFiles%\Tailscale\tailscale.exe"
"%TS%" funnel --https=443 --set-path=/WW/ 3035 off
"%TS%" funnel status
pause

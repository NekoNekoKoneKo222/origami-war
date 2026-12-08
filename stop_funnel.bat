@echo off
set "TS=tailscale.exe"
where tailscale.exe >nul 2>&1
if errorlevel 1 set "TS=%ProgramFiles%\Tailscale\tailscale.exe"
"%TS%" funnel --bg --https=443 --set-path=/ANYTHING off
"%TS%" funnel status
pause

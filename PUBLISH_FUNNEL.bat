@echo off
setlocal
set "TS=tailscale.exe"
where tailscale.exe >nul 2>&1 || set "TS=%ProgramFiles%\Tailscale\tailscale.exe"
"%TS%" status || (echo Sign in to Tailscale first. & pause & exit /b 1)
curl.exe --fail --silent http://127.0.0.1:3035/healthz >nul || (echo Start START_HOST.bat first. & pause & exit /b 1)
echo WARNING: This makes the game accessible to anyone with the URL.
echo Keep this window open. Press Ctrl+C to stop sharing.
"%TS%" funnel 3035
pause

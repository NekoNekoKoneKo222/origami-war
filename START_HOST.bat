@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js LTS first. & pause & exit /b 1)
echo PHANTOM VESSEL - Realtime WebSocket Transport (protocol 17)
echo Close any older server using port 3035 before starting.
if not defined PV_PUBLIC_HOST for /f "delims=" %%H in ('powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0GET_PUBLIC_HOST.ps1"') do set "PV_PUBLIC_HOST=%%H"
node pv-host.cjs
pause

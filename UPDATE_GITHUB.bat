@echo off
cd /d "%~dp0"
where git >nul 2>nul || (echo Git for Windows is required. & pause & exit /b 1)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0UPDATE_GITHUB.ps1"
if errorlevel 1 (echo GitHub update failed. See the message above. & pause & exit /b 1)
pause

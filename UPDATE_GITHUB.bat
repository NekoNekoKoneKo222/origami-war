@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0UPDATE_GITHUB.ps1"
if errorlevel 1 (echo Update failed. Check the error above. & pause & exit /b 1)
echo GitHub update complete.
pause

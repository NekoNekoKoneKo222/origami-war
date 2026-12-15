@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0UPDATE_GITHUB.ps1"
if errorlevel 1 echo Update failed. See the message above.
pause

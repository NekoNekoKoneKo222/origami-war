@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 22 first. & pause & exit /b 1)
set PORT=4173
call npm run prepare:host || (pause & exit /b 1)
call npm start
pause

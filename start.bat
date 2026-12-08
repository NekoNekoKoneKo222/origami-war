@echo off
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe py -3 -m venv .venv
if errorlevel 1 goto fail
.venv\Scripts\python.exe -c "import aiohttp" >nul 2>&1
if errorlevel 1 .venv\Scripts\python.exe -m pip install -r requirements.txt
if errorlevel 1 goto fail
if not exist private_config.json echo Gemini not set. Run setup_gemini.bat first.
set "PORT=3031"
echo Local: http://127.0.0.1:3031/ANYTHING/
.venv\Scripts\python.exe server.py
:fail
pause

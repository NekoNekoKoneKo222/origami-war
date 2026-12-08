@echo off
cd /d "%~dp0"
set "TS=tailscale.exe"
where tailscale.exe >nul 2>&1
if errorlevel 1 set "TS=%ProgramFiles%\Tailscale\tailscale.exe"
if not exist private_config.json goto nosetup
py -3 -c "import json; from pathlib import Path; d=json.loads(Path('private_config.json').read_text(encoding='utf-8')); assert d.get('access_code') and d.get('gemini_key')"
if errorlevel 1 goto nosetup
powershell -NoProfile -Command "try { $r=Invoke-RestMethod 'http://127.0.0.1:3031/ANYTHING/config' -TimeoutSec 3; if (-not ($r.ai -and $r.accessRequired)) {exit 1} } catch {exit 1}"
if errorlevel 1 goto noserver
"%TS%" funnel --bg --https=443 --set-path=/ANYTHING http://127.0.0.1:3031
if errorlevel 1 goto fail
"%TS%" funnel status
echo Share the HTTPS URL ending in /ANYTHING/ and the friend access code.
goto fail
:nosetup
echo Run setup_gemini.bat first.
goto fail
:noserver
echo Run start.bat first. Check local game and Gemini setup.
:fail
pause

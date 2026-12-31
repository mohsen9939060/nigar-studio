@echo off
REM One-time setup for Windows. Safe to run again.
cd /d "%~dp0"

set "PY=python"
where py >nul 2>nul && set "PY=py -3"
%PY% -c "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)" >nul 2>nul
if errorlevel 1 goto nopython

if not exist .venv\Scripts\pip.exe %PY% -m venv .venv
if not exist .venv\Scripts\pip.exe goto novenv
call .venv\Scripts\activate.bat

python tools\env_setup.py
if errorlevel 1 goto failed
set "DB=sqlite"
for /f %%d in ('python tools\env_setup.py --db') do set "DB=%%d"
set "REQ=requirements.txt"
if "%DB%"=="postgres" set "REQ=requirements-postgres.txt"

python -m pip install --upgrade pip >nul
python -m pip install -r %REQ%
if errorlevel 1 goto failed
python manage.py migrate
if errorlevel 1 goto failed
echo.
echo Done. Start with run.bat and open http://127.0.0.1:8000
pause
exit /b 0

:nopython
echo ERROR: Python 3.10+ not found. Install it from python.org and tick "Add python.exe to PATH".
goto failed
:novenv
echo ERROR: could not create the .venv folder.
:failed
echo Setup did not finish. Read the message above.
pause
exit /b 1

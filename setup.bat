@echo off
REM One-time setup for Windows
cd /d "%~dp0"
if not exist .venv python -m venv .venv
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip >nul
pip install -r requirements.txt
if not exist .env copy .env.example .env >nul
python manage.py migrate
echo.
echo Done. Start with run.bat and open http://127.0.0.1:8000
pause

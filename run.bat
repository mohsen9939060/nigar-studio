@echo off
cd /d "%~dp0"
if not exist .venv (echo Run setup.bat first & pause & exit /b 1)
call .venv\Scripts\activate.bat
python manage.py migrate --noinput >nul
python manage.py runserver 127.0.0.1:8000

@echo off
cd /d "%~dp0"
if not exist .venv\Scripts\activate.bat goto nosetup
call .venv\Scripts\activate.bat
python manage.py migrate --noinput >nul
if errorlevel 1 goto failed
python manage.py runserver 127.0.0.1:8000
exit /b

:nosetup
echo Run setup.bat first
pause
exit /b 1
:failed
echo ERROR: database migration failed. Check .env.
pause
exit /b 1

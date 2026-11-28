@echo off
title SNAPSNACK - Web Development Server
echo ==========================================
echo   Starting SNAPSNACK Web Dev Server...
echo ==========================================
echo.
cd /d "%~dp0"
call npx vite --host
pause

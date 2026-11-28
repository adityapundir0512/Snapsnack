@echo off
title SNAPSNACK - Expo Go Server
echo ==========================================
echo   Starting SNAPSNACK for Expo Go...
echo ==========================================
echo.
cd /d "%~dp0"
cd /d "%~dp0mobile"
call npx.cmd expo start -c
pause

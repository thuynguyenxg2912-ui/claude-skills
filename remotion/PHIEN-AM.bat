@echo off
title Phien am phu de - Remotion
cd /d "%~dp0"
if "%~1"=="" (
  echo Keo tha file video vao bieu tuong PHIEN-AM.bat de tach phu de tieng Viet.
  pause
  exit /b
)
node scripts\phien-am.mjs "%~1"
pause

@echo off
title Xuat video - Remotion
cd /d "%~dp0"
set /p COMP=Ten composition (vd KeywordSfxDemo):
if "%COMP%"=="" exit /b
node scripts\xuat.mjs %COMP% out\%COMP%.mp4 --lufs -14
echo File o: %~dp0out\%COMP%.mp4
pause

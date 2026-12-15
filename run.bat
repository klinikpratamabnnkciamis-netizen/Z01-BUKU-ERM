@echo off
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo Node.js belum terpasang atau tidak ditemukan di PATH.
  pause
  exit /b 1
)

wscript.exe //nologo "%~dp0launch-hidden.vbs"
exit /b 0

@echo off
cd /d "%~dp0"

if not exist ".server.pid" (
  echo Server tidak sedang berjalan (.server.pid tidak ditemukan).
  exit /b 0
)

set /p SERVER_PID=<.server.pid
if "%SERVER_PID%"=="" (
  del /q ".server.pid" >nul 2>&1
  exit /b 0
)

taskkill /PID %SERVER_PID% /F >nul 2>&1
del /q ".server.pid" >nul 2>&1
echo Server Buku ERM (PID %SERVER_PID%) telah dihentikan.
exit /b 0

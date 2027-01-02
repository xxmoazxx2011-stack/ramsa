@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Opening its page. Install the LTS version, then run this file again.
  start https://nodejs.org/en/download
  pause
  exit /b
)
if exist node_modules\.ready goto run
echo Downloading the parts of the program. This takes a few minutes. Please do not close this window.
call npm install --no-fund --no-audit
if errorlevel 1 (
  echo.
  echo The download did not finish. Check the internet, then run this file again.
  pause
  exit /b
)
echo ok> node_modules\.ready
:run
node start.mjs
pause

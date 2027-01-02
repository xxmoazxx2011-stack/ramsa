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
call npm install --no-fund --no-audit && echo ok> node_modules\.ready
if not exist node_modules\.ready (
  echo.
  echo The download did not finish. Check the internet, then run this file again.
  pause
  exit /b
)
:run
rem Keep the token that an earlier copy in the same folder already saved.
if not exist .env for /d %%d in ("%~dp0..\..\..\*") do if not exist .env if exist "%%d\RAMSA\bot\.env" copy "%%d\RAMSA\bot\.env" .env >nul
node update.mjs
node telegram.mjs
pause

@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Opening its page. Install the LTS version, then run this file again.
  start https://nodejs.org/en/download
  pause
  exit /b
)
if not exist node_modules call npm install --no-fund --no-audit
node start.mjs
pause

@echo off
title PearlTax Automation
echo.
echo   PearlTax Automation - Uganda's automated tax agency
echo   ==================================================
echo.
where node >nul 2>nul
if %errorlevel%==0 (
  echo   Node.js found. Checking dependencies...
  if not exist "node_modules" (
    echo   Installing dependencies ^(first run only, a few minutes^)...
    call npm install
  )
  echo   Starting dev server at http://localhost:5173/pearltax-automation/ ...
  call npm run dev
) else (
  echo   Node.js was not found on this machine.
  echo.
  echo   To VIEW the app right now:  double-click  dist\index.html
  echo.
  echo   To EDIT the app: install Node.js LTS from https://nodejs.org
  echo   then double-click this file again.
  echo.
  pause
)

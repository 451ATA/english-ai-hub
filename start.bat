@echo off
rem English AI Hub: double-click to install and open the site.
chcp 65001 >nul
title English AI Hub
cd /d "%~dp0"

set "NODE_EXE="
node -e "process.exit(+process.versions.node.split('.')[0]>=22?0:1)" >nul 2>nul
if not errorlevel 1 set "NODE_EXE=node"
if not defined NODE_EXE if exist ".runtime\node.exe" set "NODE_EXE=.runtime\node.exe"
if not defined NODE_EXE (
  powershell -NoProfile -ExecutionPolicy Bypass -File "scripts\get-node.ps1"
  if exist ".runtime\node.exe" set "NODE_EXE=.runtime\node.exe"
)
if not defined NODE_EXE (
  echo.
  echo Node.js was not installed. Get it from https://nodejs.org and start this file again.
  pause
  exit /b 1
)

"%NODE_EXE%" scripts\launch.mjs %*
if errorlevel 1 pause
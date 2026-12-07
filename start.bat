@echo off
cd /d "%~dp0"
docker compose up -d || goto :eof
if not exist node_modules call npm install
call npm run dev

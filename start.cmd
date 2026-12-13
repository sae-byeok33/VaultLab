@echo off
cd /d "%~dp0"
call npm ci || goto failed
docker compose up -d || goto failed
echo Wait for Keycloak, then visit http://localhost:3001/
call npm start
:failed
pause

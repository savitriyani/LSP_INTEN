@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Dependencies belum terpasang. Jalankan npm install terlebih dahulu.
  pause
  exit /b 1
)
if not exist .env (
  echo File .env belum tersedia. Jalankan npm run setup terlebih dahulu.
  pause
  exit /b 1
)
npm start
pause

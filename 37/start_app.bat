@echo off
echo Starting Online Test Platform...

start cmd /k "cd server && npm start"
start cmd /k "cd client && npm run dev"

echo Application started!
echo Server: http://localhost:5000
echo Client: http://localhost:5173
pause

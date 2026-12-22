@echo off
title StudentPulse AI Launcher
echo ==========================================================
echo  Starting StudentPulse AI (Team Byte Force)
echo  Core Philosophy: Evidence -^> Insight -^> Action
echo ==========================================================

set ROOT=%~dp0
start "StudentPulse AI Backend (Port 8001)" cmd /k "cd /d %ROOT%backend && set PYTHONPATH=. && %ROOT%backend\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001"
start "StudentPulse AI Frontend (Port 5173)" cmd /k "cd /d %ROOT%frontend && npm.cmd run dev"

echo.
echo Backend API Docs: http://127.0.0.1:8001/docs
echo Frontend Web App: http://localhost:5173
echo.
pause

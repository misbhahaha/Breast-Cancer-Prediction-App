@echo off
echo === Breast Cancer Diagnostic App ===
echo.

REM ── Backend ──────────────────────────────────────────────────────────────
cd backend

if not exist venv (
    echo Creating Python virtual environment...
    python -m venv venv
)

call venv\Scripts\activate

echo Installing Python dependencies...
pip install -r requirements.txt --quiet

echo Starting Django server on http://localhost:8000 ...
start "Django Backend" cmd /k "venv\Scripts\activate && python manage.py runserver"

cd ..

REM ── Frontend ─────────────────────────────────────────────────────────────
cd frontend

if not exist node_modules (
    echo Installing Node.js dependencies (this may take a minute)...
    npm install
)

echo Starting React app on http://localhost:3000 ...
start "React Frontend" cmd /k "npm start"

cd ..

echo.
echo Both servers are starting. Open http://localhost:3000 in your browser.
pause

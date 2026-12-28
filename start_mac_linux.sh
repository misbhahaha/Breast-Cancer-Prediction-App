#!/bin/bash
set -e
echo "=== Breast Cancer Diagnostic App ==="

# ── Backend ───────────────────────────────────────────────────────────────
cd backend

if [ ! -d venv ]; then
  echo "Creating Python virtual environment..."
  python3 -m venv venv
fi

source venv/bin/activate

echo "Installing Python dependencies..."
pip install -r requirements.txt --quiet

echo "Starting Django server on http://localhost:8000 ..."
python manage.py runserver &
DJANGO_PID=$!

cd ..

# ── Frontend ──────────────────────────────────────────────────────────────
cd frontend

if [ ! -d node_modules ]; then
  echo "Installing Node.js dependencies (this may take a minute)..."
  npm install
fi

echo "Starting React app on http://localhost:3000 ..."
npm start &
REACT_PID=$!

cd ..

echo ""
echo "Both servers running. Press Ctrl+C to stop."
trap "kill $DJANGO_PID $REACT_PID 2>/dev/null; exit" INT
wait

# Breast Cancer Diagnostic — React + Django ML Dashboard

A full-stack web application that trains 5 ML classifiers on the Wisconsin
Breast Cancer dataset and exposes an interactive dashboard for exploration
and real-time prediction.

---

## Project structure

```
breast_cancer_app/
├── backend/                  ← Django REST API
│   ├── manage.py
│   ├── requirements.txt
│   ├── backend/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   └── api/
│       ├── ml_model.py       ← trains all 5 classifiers on startup
│       ├── views.py          ← REST endpoints
│       └── urls.py
└── frontend/                 ← React UI
    ├── package.json
    ├── public/index.html
    └── src/
        ├── App.js / App.css
        ├── index.js / index.css
        ├── api.js            ← axios helpers
        └── pages/
            ├── Overview.js   ← dataset stats + charts
            ├── Models.js     ← accuracy + confusion matrices
            ├── Features.js   ← importance + heatmap
            └── Predict.js    ← live slider prediction
```

---

## Prerequisites

| Tool    | Version  |
|---------|----------|
| Python  | ≥ 3.9    |
| Node.js | ≥ 18     |
| npm     | ≥ 9      |

---

## Setup (first time)

### 1 — Backend

```bash
cd breast_cancer_app/backend

# Create and activate virtual environment
python -m venv venv

# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2 — Frontend

```bash
cd breast_cancer_app/frontend
npm install
```

---

## Running the app

Open **two terminals** in VS Code (Terminal → New Terminal).

**Terminal 1 — Django backend (port 8000)**

```bash
cd breast_cancer_app/backend
source venv/bin/activate        # or venv\Scripts\activate on Windows
python manage.py runserver
```

Wait until you see:
```
Starting development server at http://127.0.0.1:8000/
```

The first run trains all 5 classifiers — this takes ~5 seconds.

**Terminal 2 — React frontend (port 3000)**

```bash
cd breast_cancer_app/frontend
npm start
```

Your browser opens automatically at **http://localhost:3000**

---

## API endpoints

| Method | URL                        | Description                              |
|--------|----------------------------|------------------------------------------|
| GET    | /api/stats/                | Dataset size, class counts, feature list |
| GET    | /api/models/               | Accuracy + confusion matrix for all 5    |
| GET    | /api/features/             | Top-15 feature importances               |
| GET    | /api/correlation/          | Pairwise correlation matrix              |
| GET    | /api/ranges/               | Min / max / mean per feature             |
| POST   | /api/predict/              | Predict from supplied feature values     |

**Predict example (curl)**

```bash
curl -X POST http://localhost:8000/api/predict/ \
  -H "Content-Type: application/json" \
  -d '{"features": {"mean radius": 17.5, "mean texture": 21.0, "mean perimeter": 115.0}}'
```

---

## Dashboard pages

| Page              | What you see                                             |
|-------------------|----------------------------------------------------------|
| Overview          | Sample counts, class ratio pie chart, all 30 features    |
| Model Comparison  | Accuracy bar chart, ranked table, per-model confusion matrix + precision/recall |
| Feature Analysis  | Top-10 importance bars, correlation bars, heatmap table  |
| Predict Diagnosis | 12 feature sliders → real-time Random Forest prediction  |

---

## Notes

- The dataset is loaded from **scikit-learn's built-in loader** — no Kaggle
  account or CSV download required.
- Django is configured with SQLite (db.sqlite3), which is not included in the repository.
- The React dev server proxies `/api/*` requests to `localhost:8000` via
  the `"proxy"` field in package.json.

## Live demo

https://breast-cancer-frontend-wz8q.onrender.com

The first visit may take about a minute while the free server wakes up. Educational demo only, not for medical use.

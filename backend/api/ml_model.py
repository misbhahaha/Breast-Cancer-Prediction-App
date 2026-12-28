"""
ml_model.py — Trains classifiers on the Wisconsin Breast Cancer dataset
and exposes helper functions used by the REST views.
The dataset is downloaded on first run via sklearn's built-in loader
(no Kaggle account needed).
"""

import numpy as np
import warnings
warnings.filterwarnings('ignore')

from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import GaussianNB
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report
import pandas as pd

# ── Load & prepare data ──────────────────────────────────────────────────────
_raw = load_breast_cancer()
FEATURE_NAMES = list(_raw.feature_names)
TARGET_NAMES  = ['Benign', 'Malignant']

df_full = pd.DataFrame(_raw.data, columns=FEATURE_NAMES)
df_full['diagnosis'] = _raw.target          # 0 = malignant, 1 = benign  (sklearn convention)
# Flip so that 1 = malignant (matches the notebook convention)
df_full['diagnosis'] = 1 - df_full['diagnosis']

X = df_full[FEATURE_NAMES]
y = df_full['diagnosis']

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

scaler = StandardScaler()
X_train_s = scaler.fit_transform(X_train)
X_test_s  = scaler.transform(X_test)

# ── Train all five classifiers ───────────────────────────────────────────────
_models_cfg = [
    ('Random Forest',       RandomForestClassifier(n_estimators=100, random_state=42)),
    ('Decision Tree',       DecisionTreeClassifier(random_state=42)),
    ('K-Nearest Neighbor',  KNeighborsClassifier(n_neighbors=2)),
    ('Logistic Regression', LogisticRegression(max_iter=10000)),
    ('Naive Bayes',         GaussianNB()),
]

trained_models = {}
model_accuracies = {}
model_reports = {}
model_cms = {}

for name, clf in _models_cfg:
    clf.fit(X_train_s, y_train)
    preds = clf.predict(X_test_s)
    acc   = accuracy_score(y_test, preds)
    cm    = confusion_matrix(y_test, preds).tolist()
    rep   = classification_report(y_test, preds, target_names=['Benign', 'Malignant'], output_dict=True)

    trained_models[name]    = clf
    model_accuracies[name]  = round(acc * 100, 2)
    model_cms[name]         = cm
    model_reports[name]     = rep

# Best model (Random Forest) for single predictions
best_model = trained_models['Random Forest']

# ── Public helpers ───────────────────────────────────────────────────────────

def get_dataset_stats():
    n_benign    = int((y == 0).sum())
    n_malignant = int((y == 1).sum())
    return {
        'total': len(df_full),
        'benign': n_benign,
        'malignant': n_malignant,
        'features': len(FEATURE_NAMES),
        'feature_names': FEATURE_NAMES,
    }


def get_model_comparison():
    results = []
    colors = ['#2a78d6', '#e34948', '#eda100', '#1baf7a', '#4a3aa7']
    for i, (name, _) in enumerate(_models_cfg):
        cm = model_cms[name]
        rep = model_reports[name]
        results.append({
            'name': name,
            'accuracy': model_accuracies[name],
            'color': colors[i],
            'confusion_matrix': cm,
            'precision_benign':    round(rep['Benign']['precision'] * 100, 1),
            'recall_benign':       round(rep['Benign']['recall'] * 100, 1),
            'precision_malignant': round(rep['Malignant']['precision'] * 100, 1),
            'recall_malignant':    round(rep['Malignant']['recall'] * 100, 1),
            'f1_malignant':        round(rep['Malignant']['f1-score'] * 100, 1),
        })
    return results


def get_feature_importance():
    rf = trained_models['Random Forest']
    importances = rf.feature_importances_
    corr_with_diag = [
        abs(float(np.corrcoef(X[f], y)[0, 1]))
        for f in FEATURE_NAMES
    ]
    items = sorted(
        zip(FEATURE_NAMES, importances, corr_with_diag),
        key=lambda x: x[1], reverse=True
    )
    return [
        {'name': name, 'importance': round(float(imp) * 100, 2), 'correlation': round(corr, 3)}
        for name, imp, corr in items[:15]
    ]


def get_correlation_matrix():
    top_feats = [item['name'] for item in get_feature_importance()[:6]]
    corr = df_full[top_feats + ['diagnosis']].corr()
    return {
        'features': top_feats,
        'matrix': corr.round(3).values.tolist(),
        'labels': top_feats + ['diagnosis'],
    }


def predict_single(feature_values: dict):
    """
    feature_values: {feature_name: float_value, ...}
    Returns prediction label, probability and confidence.
    """
    row = np.array([[feature_values.get(f, float(X[f].mean())) for f in FEATURE_NAMES]])
    row_scaled = scaler.transform(row)
    pred  = int(best_model.predict(row_scaled)[0])
    proba = best_model.predict_proba(row_scaled)[0]
    return {
        'prediction': 'Malignant' if pred == 1 else 'Benign',
        'prediction_code': pred,
        'confidence': round(float(max(proba)) * 100, 1),
        'prob_benign': round(float(proba[0]) * 100, 1),
        'prob_malignant': round(float(proba[1]) * 100, 1),
    }


def get_feature_ranges():
    """Min, max and mean for every feature — used to populate sliders."""
    return {
        f: {
            'min':  round(float(X[f].min()), 4),
            'max':  round(float(X[f].max()), 4),
            'mean': round(float(X[f].mean()), 4),
            'std':  round(float(X[f].std()), 4),
        }
        for f in FEATURE_NAMES
    }

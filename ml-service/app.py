import os
import json
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
import joblib

app = Flask(__name__)
CORS(app)

MODEL_DIR = os.path.join(os.path.dirname(__file__), 'models')
os.makedirs(MODEL_DIR, exist_ok=True)
MODEL_PATH = os.path.join(MODEL_DIR, 'performance_model.pkl')
SCALER_PATH = os.path.join(MODEL_DIR, 'scaler.pkl')
META_PATH = os.path.join(MODEL_DIR, 'meta.json')

FEATURE_COLUMNS = [
    'attendancePercentage',
    'quizAverage',
    'assignmentAverage',
    'midtermScore',
]

model = None
scaler = None
meta = {'modelVersion': '1.0', 'algorithm': 'RandomForest', 'hyperparameters': {}}


def load_model():
    global model, scaler, meta
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
        scaler = joblib.load(SCALER_PATH)
        if os.path.exists(META_PATH):
            with open(META_PATH) as f:
                meta = json.load(f)


def percentage_to_grade(pct):
    if pct >= 85:
        return 'A'
    if pct >= 70:
        return 'B'
    if pct >= 55:
        return 'C'
    if pct >= 40:
        return 'D'
    return 'F'


def percentage_to_risk(pct):
    if pct >= 70:
        return 'low'
    if pct >= 50:
        return 'medium'
    return 'high'


def pct_to_class(pct):
    if pct >= 85:
        return 0
    if pct >= 70:
        return 1
    if pct >= 55:
        return 2
    if pct >= 40:
        return 3
    return 4


def class_to_pct(cls):
    return [90, 77, 62, 47, 25][int(cls)]


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'modelLoaded': model is not None})


@app.route('/train', methods=['POST'])
def train():
    global model, scaler, meta

    payload = request.get_json() or {}
    data = payload.get('data', [])

    if len(data) < 3:
        synthetic = generate_synthetic_data(100)
        data = synthetic

    df = pd.DataFrame(data)
    for col in FEATURE_COLUMNS:
        if col not in df.columns:
            df[col] = 0

    df['finalScore'] = df.get('finalScore', df['midtermScore'] + np.random.uniform(-10, 10, len(df)))
    df['label'] = df['finalScore'].apply(pct_to_class)

    X = df[FEATURE_COLUMNS].values
    y = df['label'].values

    imputer = SimpleImputer(strategy='mean')
    X = imputer.fit_transform(X)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    algorithm = payload.get('algorithm', 'random_forest')
    if algorithm == 'decision_tree':
        clf = DecisionTreeClassifier(max_depth=5, random_state=42)
        algo_name = 'DecisionTree'
        hyperparams = {'max_depth': 5, 'random_state': 42}
    else:
        clf = RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42)
        algo_name = 'RandomForest'
        hyperparams = {'n_estimators': 100, 'max_depth': 8, 'random_state': 42}

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42
    )

    clf.fit(X_train, y_train)
    y_pred = clf.predict(X_test)

    cv_scores = cross_val_score(clf, X_scaled, y, cv=5)

    metrics = {
        'accuracy': float(accuracy_score(y_test, y_pred)),
        'precision': float(precision_score(y_test, y_pred, average='weighted', zero_division=0)),
        'recall': float(recall_score(y_test, y_pred, average='weighted', zero_division=0)),
        'f1Score': float(f1_score(y_test, y_pred, average='weighted', zero_division=0)),
        'crossValidationMean': float(cv_scores.mean()),
    }

    model_version = datetime.now().strftime('v%Y%m%d_%H%M%S')
    joblib.dump(clf, MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)

    meta = {
        'modelVersion': model_version,
        'algorithm': algo_name,
        'hyperparameters': hyperparams,
        'metrics': metrics,
        'trainedAt': datetime.now().isoformat(),
    }
    with open(META_PATH, 'w') as f:
        json.dump(meta, f)

    model = clf

    return jsonify({
        'modelVersion': model_version,
        'algorithm': algo_name,
        'hyperparameters': hyperparams,
        'metrics': metrics,
    })


@app.route('/predict', methods=['POST'])
def predict():
    global model, scaler, meta

    if model is None:
        load_model()
    if model is None:
        train()

    features = request.get_json() or {}
    row = [[
        features.get('attendancePercentage', 0),
        features.get('quizAverage', 0),
        features.get('assignmentAverage', 0),
        features.get('midtermScore', 0),
    ]]

    X_scaled = scaler.transform(row)
    proba = model.predict_proba(X_scaled)[0]
    predicted_class = int(model.predict(X_scaled)[0])
    confidence = float(max(proba))

    predicted_pct = class_to_pct(predicted_class)

    return jsonify({
        'predictedGrade': percentage_to_grade(predicted_pct),
        'predictedPercentage': round(predicted_pct, 2),
        'riskLevel': percentage_to_risk(predicted_pct),
        'confidence': round(confidence, 4),
        'modelVersion': meta.get('modelVersion', '1.0'),
    })


def generate_synthetic_data(n=100):
    records = []
    for _ in range(n):
        attendance = np.random.uniform(60, 100)
        quiz = np.random.uniform(40, 100)
        assignment = np.random.uniform(40, 100)
        midterm = np.random.uniform(30, 100)
        final_score = (
            attendance * 0.2 + quiz * 0.15 + assignment * 0.15 + midterm * 0.5
        ) + np.random.uniform(-8, 8)
        final_score = max(0, min(100, final_score))
        records.append({
            'attendancePercentage': round(attendance, 2),
            'quizAverage': round(quiz, 2),
            'assignmentAverage': round(assignment, 2),
            'midtermScore': round(midterm, 2),
            'finalScore': round(final_score, 2),
        })
    return records


load_model()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)

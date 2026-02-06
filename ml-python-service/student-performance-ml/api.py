from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import joblib
import pandas as pd
import json

app = FastAPI(title="Student Performance ML API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("best_model.joblib")
feature_columns = joblib.load("feature_columns.joblib")

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/predict")
def predict(payload: dict):
    df = pd.DataFrame([payload])

    # ✅ Force drop excluded attributes even if frontend accidentally sends them
    for col in ["sex", "address", "school"]:
        if col in df.columns:
            df = df.drop(columns=[col])

    # One-hot encode
    df = pd.get_dummies(df, drop_first=True)

    # Align columns to training feature columns
    for col in feature_columns:
        if col not in df.columns:
            df[col] = 0

    # Remove any extra columns the client might send
    df = df[feature_columns]

    pred = model.predict(df)[0]
    pred = max(0.0, min(20.0, float(pred)))

    return {"predicted_g3": pred}

@app.get("/research/results")
def research_results():
    with open("research_results.json", "r") as f:
        return json.load(f)

@app.get("/explain/feature-importance")
def explain_feature_importance():
    with open("permutation_importance_top20.json", "r") as f:
        return json.load(f)

@app.get("/research/uncertainty")
def research_uncertainty():
    with open("uncertainty_stats.json", "r") as f:
        return json.load(f)

@app.get("/research/fairness")
def research_fairness():
    with open("fairness_audit.json", "r") as f:
        return json.load(f)

@app.get("/research/residuals")
def research_residuals():
    with open("residuals.json", "r") as f:
        return json.load(f)

@app.get("/research/calibration")
def research_calibration():
    with open("calibration.json", "r") as f:
        return json.load(f)

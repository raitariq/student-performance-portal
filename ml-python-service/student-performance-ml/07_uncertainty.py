import json
import numpy as np
import pandas as pd
from sklearn.model_selection import KFold, cross_val_predict
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from sklearn.ensemble import RandomForestRegressor

RANDOM_STATE = 42

def load_data():
    df = pd.read_csv("student-mat.csv", sep=";")
    y = df["G3"]
    X = df.drop(columns=["G3", "G2", "G1"])  # leakage control
    X = pd.get_dummies(X, drop_first=True)
    return X, y

def main():
    X, y = load_data()

    model = RandomForestRegressor(
        n_estimators=400,
        random_state=RANDOM_STATE,
        max_features="sqrt",
    )

    cv = KFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)

    preds = cross_val_predict(model, X, y, cv=cv, n_jobs=-1)

    rmse = float(mean_squared_error(y, preds) ** 0.5)
    mae = float(mean_absolute_error(y, preds))
    r2 = float(r2_score(y, preds))

    out = {
        "method": "cv_residual_uncertainty",
        "cv_folds": 5,
        "rmse_cv": rmse,
        "mae_cv": mae,
        "r2_cv": r2,
        "interval_note": "Approx 95% PI = pred ± 1.96 * RMSE(CV)",
        "random_state": RANDOM_STATE,
    }

    with open("uncertainty_stats.json", "w") as f:
        json.dump(out, f, indent=2)

    print("✅ Saved uncertainty_stats.json")
    print(out)

if __name__ == "__main__":
    main()

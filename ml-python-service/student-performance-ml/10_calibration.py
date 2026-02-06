import json
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

RANDOM_STATE = 42

def load_data():
    df = pd.read_csv("student-mat.csv", sep=";")
    y = df["G3"]
    X = df.drop(columns=["G3", "G2", "G1"])
    X = pd.get_dummies(X, drop_first=True)
    return X, y

def main():
    X, y = load_data()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE
    )

    model = RandomForestRegressor(
        n_estimators=400,
        random_state=RANDOM_STATE,
        max_features="sqrt"
    )
    model.fit(X_train, y_train)
    preds = model.predict(X_test)

    # Clamp to grade range
    preds = np.clip(preds, 0, 20)

    # Scatter points (optionally downsample if needed)
    points = [
        {"actual": float(a), "predicted": float(p)}
        for a, p in zip(y_test.values, preds)
    ]

    mae = float(mean_absolute_error(y_test, preds))
    rmse = float(np.sqrt(mean_squared_error(y_test, preds)))
    r2 = float(r2_score(y_test, preds))

    out = {
        "definition": "calibration scatter: predicted vs actual (test split)",
        "random_state": RANDOM_STATE,
        "n_test": int(len(y_test)),
        "metrics": {"mae": mae, "rmse": rmse, "r2": r2},
        "axis": {"min": 0, "max": 20},
        "ideal_line": [{"x": 0, "y": 0}, {"x": 20, "y": 20}],
        "points": points
    }

    with open("calibration.json", "w") as f:
        json.dump(out, f, indent=2)

    print("✅ Saved calibration.json")

if __name__ == "__main__":
    main()

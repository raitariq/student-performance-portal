import json
import numpy as np
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor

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

    residuals = (y_test.values - preds).astype(float)  # actual - predicted

    # Build histogram bins for display
    bins = np.arange(-20, 21, 2)  # -20 to 20 step 2
    hist, edges = np.histogram(residuals, bins=bins)

    data = []
    for i in range(len(hist)):
        mid = float((edges[i] + edges[i+1]) / 2)
        data.append({"bin": mid, "count": int(hist[i])})

    out = {
        "definition": "residual = actual - predicted (test split)",
        "n_test": int(len(residuals)),
        "mean_residual": float(residuals.mean()),
        "std_residual": float(residuals.std()),
        "histogram": data,
        "bin_width": 2,
        "random_state": RANDOM_STATE
    }

    with open("residuals.json", "w") as f:
        json.dump(out, f, indent=2)

    print("✅ Saved residuals.json")

if __name__ == "__main__":
    main()

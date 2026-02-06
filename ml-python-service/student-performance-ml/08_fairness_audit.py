import json
import numpy as np
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.ensemble import RandomForestRegressor

RANDOM_STATE = 42

def rmse(y_true, y_pred):
    return mean_squared_error(y_true, y_pred) ** 0.5

def load_raw():
    return pd.read_csv("student-mat.csv", sep=";")

def preprocess(df):
    y = df["G3"].copy()
    X = df.drop(columns=["G3", "G2", "G1"])  # leakage control
    X = pd.get_dummies(X, drop_first=True)
    return X, y

def group_report(df_test_raw, y_true, y_pred, group_col):
    out = []
    for g, idx in df_test_raw.groupby(group_col).groups.items():
        yt = y_true.loc[idx]
        yp = pd.Series(y_pred, index=y_true.index).loc[idx]
        out.append({
            "group": str(g),
            "count": int(len(idx)),
            "mae": float(mean_absolute_error(yt, yp)),
            "rmse": float(rmse(yt, yp)),
        })
    # sort worst MAE first
    out.sort(key=lambda d: d["mae"], reverse=True)
    return out

def main():
    df = load_raw()

    # keep raw columns for grouping
    df_train, df_test = train_test_split(df, test_size=0.2, random_state=RANDOM_STATE)

    X_train, y_train = preprocess(df_train)
    X_test, y_test = preprocess(df_test)

    model = RandomForestRegressor(
        n_estimators=400,
        random_state=RANDOM_STATE,
        max_features="sqrt",
    )
    model.fit(X_train, y_train)
    preds = model.predict(X_test)

    overall = {
        "mae": float(mean_absolute_error(y_test, preds)),
        "rmse": float(rmse(y_test, preds)),
        "r2": float(r2_score(y_test, preds)),
        "n_test": int(len(y_test)),
    }

    fairness = {
        "sex": group_report(df_test, y_test, preds, "sex"),
        "address": group_report(df_test, y_test, preds, "address"),
        "school": group_report(df_test, y_test, preds, "school"),
    }

    out = {
        "overall": overall,
        "fairness": fairness,
        "notes": {
            "definition": "Group-level error audit (MAE/RMSE) on holdout test set",
            "leakage_control": "G1 and G2 excluded from features",
            "random_state": RANDOM_STATE,
        },
    }

    with open("fairness_audit.json", "w") as f:
        json.dump(out, f, indent=2)

    print("✅ Saved fairness_audit.json")
    print("Overall:", overall)

if __name__ == "__main__":
    main()

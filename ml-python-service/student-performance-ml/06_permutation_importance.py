import json
import numpy as np
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.ensemble import RandomForestRegressor
from sklearn.inspection import permutation_importance


RANDOM_STATE = 42

def rmse(y_true, y_pred):
    return mean_squared_error(y_true, y_pred) ** 0.5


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
        max_features="sqrt",
    )
    model.fit(X_train, y_train)

    preds = model.predict(X_test)
    metrics = {
        "mae": float(mean_absolute_error(y_test, preds)),
        "rmse": float(rmse(y_test, preds)),
        "r2": float(r2_score(y_test, preds)),
    }

    print("✅ Model trained for explainability. Metrics:", metrics)

    print("✅ Computing permutation importance (this can take ~30-60s)...")
    pi = permutation_importance(
        model,
        X_test,
        y_test,
        n_repeats=15,
        random_state=RANDOM_STATE,
        n_jobs=-1,
        scoring="neg_mean_absolute_error",
    )

    importances = pi.importances_mean
    stds = pi.importances_std
    features = X.columns.to_list()

    ranked = sorted(
        [
            {"feature": f, "importance_mean": float(m), "importance_std": float(s)}
            for f, m, s in zip(features, importances, stds)
        ],
        key=lambda d: d["importance_mean"],
        reverse=True,
    )

    top20 = ranked[:20]

    with open("permutation_importance_top20.json", "w") as f:
        json.dump(
            {
                "method": "permutation_importance",
                "scoring": "neg_mean_absolute_error",
                "n_repeats": 15,
                "metrics_on_test": metrics,
                "top_features": top20,
            },
            f,
            indent=2,
        )

    print("💾 Saved: permutation_importance_top20.json")
    print("\nTop 10 features:")
    for row in top20[:10]:
        print(f'{row["feature"]:<25s} {row["importance_mean"]:.4f} ± {row["importance_std"]:.4f}')


if __name__ == "__main__":
    main()

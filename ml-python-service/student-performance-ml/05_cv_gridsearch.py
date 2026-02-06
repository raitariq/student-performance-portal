import json
import numpy as np
import pandas as pd

from sklearn.model_selection import KFold, cross_validate, GridSearchCV, train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.svm import SVR


RANDOM_STATE = 42

def rmse(y_true, y_pred):
    return mean_squared_error(y_true, y_pred) ** 0.5


def load_data():
    df = pd.read_csv("student-mat.csv", sep=";")
    y = df["G3"]
    X = df.drop(columns=["G3", "G2", "G1"])  # leakage control
    X = pd.get_dummies(X, drop_first=True)
    return X, y


def cv_compare_models(X, y):
    models = {
        "LinearRegression": LinearRegression(),
        "Ridge": Ridge(alpha=1.0, random_state=RANDOM_STATE),
        "DecisionTree": DecisionTreeRegressor(random_state=RANDOM_STATE),
        "RandomForest": RandomForestRegressor(random_state=RANDOM_STATE),
        "GradientBoosting": GradientBoostingRegressor(random_state=RANDOM_STATE),
        "SVR": SVR(),
    }

    cv = KFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)

    # Use cross_validate with multiple metrics
    scoring = {
        "mae": "neg_mean_absolute_error",
        "mse": "neg_mean_squared_error",
        "r2": "r2",
    }

    results = []
    for name, model in models.items():
        out = cross_validate(model, X, y, cv=cv, scoring=scoring, n_jobs=-1)

        mae_scores = -out["test_mae"]
        mse_scores = -out["test_mse"]
        rmse_scores = np.sqrt(mse_scores)
        r2_scores = out["test_r2"]

        results.append({
            "model": name,
            "mae_mean": float(mae_scores.mean()),
            "mae_std": float(mae_scores.std()),
            "rmse_mean": float(rmse_scores.mean()),
            "rmse_std": float(rmse_scores.std()),
            "r2_mean": float(r2_scores.mean()),
            "r2_std": float(r2_scores.std()),
        })

    # sort by best MAE
    results.sort(key=lambda d: d["mae_mean"])
    return results


def gridsearch_random_forest(X, y):
    # Separate final hold-out for an honest final report after tuning
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE
    )

    rf = RandomForestRegressor(random_state=RANDOM_STATE)

    param_grid = {
        "n_estimators": [200, 400],
        "max_depth": [None, 10, 20],
        "min_samples_split": [2, 5],
        "min_samples_leaf": [1, 2],
        "max_features": ["sqrt", 0.5],
    }

    cv = KFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)

    gs = GridSearchCV(
        rf,
        param_grid=param_grid,
        scoring="neg_mean_absolute_error",
        cv=cv,
        n_jobs=-1,
        verbose=1,
    )

    gs.fit(X_train, y_train)

    best = gs.best_estimator_
    preds = best.predict(X_test)

    final_metrics = {
        "mae": float(mean_absolute_error(y_test, preds)),
        "rmse": float(rmse(y_test, preds)),
        "r2": float(r2_score(y_test, preds)),
    }

    return {
        "best_params": gs.best_params_,
        "cv_best_score_mae": float(-gs.best_score_),  # convert back to positive MAE
        "holdout_metrics": final_metrics,
    }


def main():
    X, y = load_data()

    print("✅ Running 5-fold CV comparison (mean ± std)...")
    cv_results = cv_compare_models(X, y)

    print("\n📊 CV Model Comparison (sorted by MAE mean):")
    for r in cv_results:
        print(
            f'{r["model"]:16s} '
            f'MAE={r["mae_mean"]:.3f}±{r["mae_std"]:.3f}  '
            f'RMSE={r["rmse_mean"]:.3f}±{r["rmse_std"]:.3f}  '
            f'R2={r["r2_mean"]:.3f}±{r["r2_std"]:.3f}'
        )

    print("\n✅ Running GridSearchCV for RandomForest...")
    gs_result = gridsearch_random_forest(X, y)

    print("\n🏆 Best RandomForest Params:")
    print(gs_result["best_params"])
    print("\n✅ Hold-out metrics after tuning:")
    print(gs_result["holdout_metrics"])

    payload = {
        "cv_results": cv_results,
        "gridsearch_random_forest": gs_result,
        "notes": {
            "leakage_control": "G1 and G2 excluded from features",
            "cv": "5-fold KFold shuffle=True",
            "random_state": RANDOM_STATE,
        },
    }

    with open("research_results.json", "w") as f:
        json.dump(payload, f, indent=2)

    print("\n💾 Saved: research_results.json")


if __name__ == "__main__":
    main()

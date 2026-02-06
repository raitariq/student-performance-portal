import joblib
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.ensemble import RandomForestRegressor

RANDOM_STATE = 42

# Load data
df = pd.read_csv("student-mat.csv", sep=";")

# Target
y = df["G3"]

# ✅ Remove leakage + remove sensitive/proxy attributes
X = df.drop(columns=["G3", "G2", "G1", "sex", "address", "school"])

# One-hot encode categorical variables
X = pd.get_dummies(X, drop_first=True)

# Train/test split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=RANDOM_STATE
)

# Model (Random Forest)
model = RandomForestRegressor(
    n_estimators=400,
    random_state=RANDOM_STATE,
    max_features="sqrt"
)
model.fit(X_train, y_train)

# Evaluate
preds = model.predict(X_test)
mse = mean_squared_error(y_test, preds)
rmse = mse ** 0.5
mae = mean_absolute_error(y_test, preds)
r2 = r2_score(y_test, preds)

print("✅ Model trained successfully")
print(f"MAE={mae:.3f}  RMSE={rmse:.3f}  R2={r2:.3f}")

# Save artifacts
joblib.dump(model, "best_model.joblib")
joblib.dump(list(X.columns), "feature_columns.joblib")

print("✅ Saved: best_model.joblib")
print("✅ Saved: feature_columns.joblib")
print(f"✅ Feature columns count: {len(X.columns)}")

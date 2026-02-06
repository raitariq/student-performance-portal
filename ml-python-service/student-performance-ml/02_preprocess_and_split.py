import pandas as pd
from sklearn.model_selection import train_test_split

# Load data
df = pd.read_csv("student-mat.csv", sep=";")

# Target variable
y = df["G3"]

# Features (avoid leakage by excluding G1 and G2)
X = df.drop(columns=["G3", "G2", "G1"])

# One-hot encode categorical variables
X = pd.get_dummies(X, drop_first=True)

# Split data into train/test sets (80/20)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print("✅ Preprocessing complete")
print("X_train shape:", X_train.shape)
print("X_test shape:", X_test.shape)
print("Number of features after encoding:", X_train.shape[1])

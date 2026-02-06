import pandas as pd

df = pd.read_csv("student-mat.csv", sep=";")

print("Loaded dataset successfully")
print("Shape (rows, columns):", df.shape)

print("\nFirst 5 rows:")
print(df.head())

print("\nColumns:")
print(df.columns.tolist())

print("\nG3 summary:")
print(df["G3"].describe())

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, FunctionTransformer # Added FunctionTransformer
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error, r2_score
import joblib

# 1. Plain Python function for feature engineering
def add_extra_features(X):
    # Ensure X is treated as a numpy array regardless of pipeline state
    X_arr = np.asarray(X)
    
    # Avoid division by zero by adding a tiny epsilon if needed, though usually not necessary
    rooms_per_household = X_arr[:, 3] / X_arr[:, 6]
    population_per_household = X_arr[:, 5] / X_arr[:, 6]
    bedrooms_per_room = X_arr[:, 4] / X_arr[:, 3]
    
    return np.c_[X_arr, rooms_per_household, population_per_household, bedrooms_per_room]

# 2. Load data
df = pd.read_csv('housing.csv')
X = df.drop('median_house_value', axis=1)
y = df['median_house_value']

numeric_features = ['longitude', 'latitude', 'housing_median_age', 'total_rooms', 
                    'total_bedrooms', 'population', 'households', 'median_income']
categorical_features = ['ocean_proximity']

# 3. Numeric Pipeline using FunctionTransformer
numeric_transformer = Pipeline(steps=[
    ('imputer', SimpleImputer(strategy='median')),
    ('attribs_adder', FunctionTransformer(add_extra_features, validate=False)) # Wrapped here
])

categorical_transformer = Pipeline(steps=[
    ('onehot', OneHotEncoder(handle_unknown='ignore'))
])

preprocessor = ColumnTransformer(
    transformers=[
        ('num', numeric_transformer, numeric_features),
        ('cat', categorical_transformer, categorical_features)
    ])

# 4. Full Model Pipeline
model_pipeline = Pipeline(steps=[
    ('preprocessor', preprocessor),
    ('regressor', RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1))
])

# 5. Split and Train
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print("Training upgraded model with FunctionTransformer...")
model_pipeline.fit(X_train, y_train)
print("Training complete!")

# 6. Evaluate
y_pred = model_pipeline.predict(X_test)
print(f"\n--- Upgraded Model Evaluation ---")
print(f"New RMSE: ${np.sqrt(mean_squared_error(y_test, y_pred)):.2f}")
print(f"New R² Score: {r2_score(y_test, y_pred):.4f}")

# 7. Save the pipeline
joblib.dump(model_pipeline, 'housing_model.pkl')
print("\nModel successfully saved as 'housing_model.pkl'")
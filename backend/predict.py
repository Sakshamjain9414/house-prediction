from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np

app = Flask(__name__)
CORS(app)

# 1. PASTE THE EXACT TRANSFORM FUNCTION HERE SO JOBLIB CAN FIND IT
def add_extra_features(X):
    X_arr = np.asarray(X)
    rooms_per_household = X_arr[:, 3] / X_arr[:, 6]
    population_per_household = X_arr[:, 5] / X_arr[:, 6]
    bedrooms_per_room = X_arr[:, 4] / X_arr[:, 3]
    return np.c_[X_arr, rooms_per_household, population_per_household, bedrooms_per_room]


# 2. NOW LOAD THE MODEL (It will load perfectly now!)
try:
    model = joblib.load('housing_model.pkl')
    print("✅ Machine Learning Model Loaded Successfully!")
except Exception as e:
    print(f"❌ Error loading model: {e}")


@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        input_df = pd.DataFrame([{
            'longitude': float(data['longitude']),
            'latitude': float(data['latitude']),
            'housing_median_age': float(data['housing_median_age']),
            'total_rooms': float(data['total_rooms']),
            'total_bedrooms': float(data['total_bedrooms']),
            'population': float(data['population']),
            'households': float(data['households']),
            'median_income': float(data['median_income']),
            'ocean_proximity': data['ocean_proximity']
        }])
        
        prediction = model.predict(input_df)
        return jsonify({
            'success': True,
            'predicted_price': float(prediction[0])
        })
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 400

if __name__ == '__main__':
    app.run(port=5000, debug=True)
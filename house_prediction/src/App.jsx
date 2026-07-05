import { useState } from 'react';
import './App.css';

export default function App() {
  const [formData, setFormData] = useState({
    longitude: -122.23,
    latitude: 37.88,
    housing_median_age: 41,
    total_rooms: 880,
    total_bedrooms: 129,
    population: 322,
    households: 126,
    median_income: 8.32,
    ocean_proximity: 'NEAR BAY'
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'ocean_proximity' ? value : parseFloat(value) || value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:5000/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      if (response.ok) {
        setPrediction(data.predicted_price);
      } else {
        setError(data.message || 'Server processed evaluation with errors.');
      }
    } catch (error) {
      setError(
        'Could not connect to the ML prediction runtime server.' +
          (error && error.message ? ` ${error.message}` : '')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="predictor-container">
      {/* App Header */}
      <header className="predictor-header">
        <h1 className="gradient-title">
          California House Price Predictor
        </h1>
        <p className="subtitle">
          Input geographical and structural metrics to evaluate estimated property values using our trained Random Forest model.
        </p>
      </header>

      {/* Main Grid Layout */}
      <div className="main-grid">
        
        {/* Form Inputs Panel */}
        <form onSubmit={handleSubmit} className="metrics-form">
          <h2 className="form-section-title">Property Metrics</h2>
          
          {/* Geographical Parameters */}
          <div className="input-group-2col">
            <div className="input-field">
              <label>Longitude</label>
              <input type="number" step="any" name="longitude" value={formData.longitude} onChange={handleChange} required />
            </div>
            <div className="input-field">
              <label>Latitude</label>
              <input type="number" step="any" name="latitude" value={formData.latitude} onChange={handleChange} required />
            </div>
          </div>

          {/* Structural Parameters */}
          <div className="input-group-3col">
            <div className="input-field">
              <label>Median House Age</label>
              <input type="number" name="housing_median_age" value={formData.housing_median_age} onChange={handleChange} required />
            </div>
            <div className="input-field">
              <label>Total Rooms</label>
              <input type="number" name="total_rooms" value={formData.total_rooms} onChange={handleChange} required />
            </div>
            <div className="input-field">
              <label>Total Bedrooms</label>
              <input type="number" name="total_bedrooms" value={formData.total_bedrooms} onChange={handleChange} required />
            </div>
          </div>

          {/* Socioeconomic Parameters */}
          <div className="input-group-3col">
            <div className="input-field">
              <label>Population</label>
              <input type="number" name="population" value={formData.population} onChange={handleChange} required />
            </div>
            <div className="input-field">
              <label>Households</label>
              <input type="number" name="households" value={formData.households} onChange={handleChange} required />
            </div>
            <div className="input-field">
              <label>Median Income (x$10k)</label>
              <input type="number" step="any" name="median_income" value={formData.median_income} onChange={handleChange} required />
            </div>
          </div>

          {/* Categorical Spatial Selector */}
          <div className="input-field">
            <label>Ocean Proximity</label>
            <select name="ocean_proximity" value={formData.ocean_proximity} onChange={handleChange}>
              <option value="&lt;1H OCEAN">&lt;1H Ocean</option>
              <option value="INLAND">Inland</option>
              <option value="NEAR OCEAN">Near Ocean</option>
              <option value="NEAR BAY">Near Bay</option>
              <option value="ISLAND">Island</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Evaluating Data Matrix...' : 'Generate Valuation Estimate'}
          </button>
        </form>

        {/* Dynamic Display Sidebar Card */}
        <div className="sidebar-wrapper">
          <div className="results-card">
            <h3 className="results-card-title">Estimated Valuation</h3>
            
            {loading && (
              <div className="loading-spinner"></div>
            )}

            {!loading && prediction !== null && (
              <div className="animate-fade-in">
                <span className="price-display">
                  ${Number(prediction).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="status-badge">
                  Prediction Stable
                </span>
              </div>
            )}

            {!loading && prediction === null && !error && (
              <p className="placeholder-text">Submit the metrics on the left panel to populate machine learning analytics.</p>
            )}

            {error && (
              <p className="error-display">{error}</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
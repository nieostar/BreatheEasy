# Air Quality & PM Prediction System

A lightweight, machine-learning-driven Air Quality Index (AQI) and Particulate Matter ($\text{PM}_{2.5}$ & $\text{PM}_{10}$) prediction engine powered by Random Forest models and satellite/meteorological data.

---

## 🧠 Prediction Model Overview

The core ML engine uses **Random Forest Regression** (`scikit-learn`) to forecast particulate matter levels based on aerosol and weather conditions.

### Model Features & Targets

| Feature / Target | Variable Name | Description & Units |
| :--- | :--- | :--- |
| **Input Feature** | `AOD` | Aerosol Optical Depth (0.05 – 2.5) |
| **Input Feature** | `RH` | Relative Humidity (%) |
| **Input Feature** | `WS` | Wind Speed ($\text{m/s}$) |
| **Input Feature** | `T_MERRA` | Temperature (Kelvin) |
| **Target Output** | `PM2_5` | Fine Particulate Matter ($\mu\text{g/m}^3$) |
| **Target Output** | `PM10` | Coarse Particulate Matter ($\mu\text{g/m}^3$) |

---

## ⚡ Key Features

1. **Dual Random Forest Architecture**: Separate regressor models for $\text{PM}_{2.5}$ and $\text{PM}_{10}$ for optimal accuracy.
2. **Automated Fallback Engine**: If `.joblib` model binaries are not pre-trained, `predict.py` dynamically uses a physics-informed empirical model (derived from Indo-Gangetic Plain studies by Hoff & Christopher, 2009; Gupta et al., 2006).
3. **Data Auto-Cleaning**: Automatically detects temperature scales ($^\circ\text{C}$ vs. $\text{K}$), cleans missing values, and filters unrealistic outliers during training.
4. **Physical Consistency Enforcement**: Ensures $\text{PM}_{10} \ge \text{PM}_{2.5}$ on all output predictions.

---

## 🛠️ Model Training

Train the dual Random Forest models on your dataset:

```bash
# Train on default dataset (final_ml_dataset.csv)
python train_model.py

# Train on custom CSV dataset
python train_model.py path/to/your_dataset.csv
```

### Artifacts Generated
- `rf_pm25_model.joblib`: Serialized model for $\text{PM}_{2.5}$ prediction.
- `rf_pm10_model.joblib`: Serialized model for $\text{PM}_{10}$ prediction.

---

## 🔮 Making Predictions

### Direct CLI Usage
`predict.py` accepts JSON feature input via standard input arguments and outputs JSON predictions:

```bash
python predict.py '{"AOD": 0.5, "RH": 65, "WS": 2.3, "T_MERRA": 302}'
```

**Output:**
```json
{"PM2_5": 87.3, "PM10": 142.1, "source": "trained"}
```

### Server / Node.js Integration
The Node.js backend (`script.js`) invokes `predict.py` via `child_process.execFile` to compute dynamic AQI forecasts across monitoring stations and route simulations.

---

## 📋 Prerequisites & Setup

```bash
# Python dependencies
pip install scikit-learn joblib pandas numpy

# Node.js backend
npm install
npm start
```

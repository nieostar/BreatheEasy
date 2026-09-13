<<<<<<< HEAD
"""
predict.py
==========
Called by script.js (Node.js) via child_process.execFile:
    python3 predict.py '{"AOD": 0.5, "RH": 65, "WS": 2.3, "T_MERRA": 302}'

Outputs a single JSON line:
    {"PM2_5": 87.3, "PM10": 142.1}

Model priority:
    1. rf_pm25_model.joblib / rf_pm10_model.joblib  — your trained models (best accuracy)
    2. Fallback physics-based Random Forest          — trained on synthetic Delhi data
       generated from well-established empirical relationships. Used automatically
       when .joblib files are not found. No dataset required.
"""

import sys
import os
import json
import warnings
warnings.filterwarnings("ignore")

import numpy as np

FEATURES    = ["AOD", "RH", "WS", "T_MERRA"]
MODEL_PM25  = os.path.join(os.path.dirname(__file__), "rf_pm25_model.joblib")
MODEL_PM10  = os.path.join(os.path.dirname(__file__), "rf_pm10_model.joblib")


# ── Fallback: generate synthetic Delhi training data ─────────────────────────
# Based on published empirical relationships for the Indo-Gangetic Plain:
#   • PM2.5 increases with AOD and RH, decreases with wind speed
#   • Temperature inversion effect (peak pollution at ~295–300K)
#   • Sources: Hoff & Christopher (2009), Gupta et al. (2006), Kumar et al. (2015)

def generate_synthetic_data(n=3000, seed=42):
    rng = np.random.default_rng(seed)

    AOD    = rng.uniform(0.05, 2.5,  n)   # Delhi AOD range
    RH     = rng.uniform(20,   95,   n)   # % humidity
    WS     = rng.uniform(0.5,  8.0,  n)   # m/s wind speed
    T      = rng.uniform(275,  315,  n)   # Kelvin

    # PM2.5 empirical model (µg/m³)
    #   High AOD → high PM2.5 (primary driver)
    #   High RH  → hygroscopic growth of particles (increases apparent PM)
    #   High WS  → dispersion (decreases PM)
    #   Low T    → temperature inversion traps pollution
    inversion = np.clip(1.8 - (T - 275) / 30, 0.7, 1.8)
    pm25_base = (
        55  * AOD
        + 0.4 * RH
        - 5.5 * WS
        + 20  * inversion
        + rng.normal(0, 8, n)            # measurement noise
    )
    pm25_base = np.clip(pm25_base, 5, 500)

    # PM10 correlates with PM2.5 but also has additional coarse fraction
    pm10_base = (
        pm25_base * rng.uniform(1.5, 2.2, n)   # coarse-to-fine ratio
        + 0.3 * RH
        - 3.0 * WS
        + rng.normal(0, 12, n)
    )
    pm10_base = np.clip(pm10_base, pm25_base, 800)

    X  = np.column_stack([AOD, RH, WS, T])
    return X, pm25_base, pm10_base


def build_fallback_models():
    from sklearn.ensemble import RandomForestRegressor
    X, y25, y10 = generate_synthetic_data(n=4000)
    rf25 = RandomForestRegressor(n_estimators=100, max_depth=12, n_jobs=-1, random_state=42)
    rf10 = RandomForestRegressor(n_estimators=100, max_depth=12, n_jobs=-1, random_state=42)
    rf25.fit(X, y25)
    rf10.fit(X, y10)
    return rf25, rf10


# ── Load or build models ──────────────────────────────────────────────────────
try:
    import joblib
    models_exist = os.path.exists(MODEL_PM25) and os.path.exists(MODEL_PM10)

    if models_exist:
        rf_pm25 = joblib.load(MODEL_PM25)
        rf_pm10 = joblib.load(MODEL_PM10)
        source  = "trained"
    else:
        # No saved models — build fallback on first call, then cache in memory.
        # On subsequent calls within the same Node process lifetime (execFile spawns
        # a fresh Python process each time), we rebuild. For production, run
        # train_model.py to generate proper .joblib files.
        rf_pm25, rf_pm10 = build_fallback_models()
        source = "fallback"

except ImportError:
    # sklearn or joblib not installed
    print(json.dumps({"error": "scikit-learn and joblib required: pip install scikit-learn joblib"}))
    sys.exit(1)


# ── Parse input & predict ─────────────────────────────────────────────────────
try:
    input_data = json.loads(sys.argv[1])
    X = np.array([[input_data.get(f, 0) for f in FEATURES]])

    pm25_pred = float(rf_pm25.predict(X)[0])
    pm10_pred = float(rf_pm10.predict(X)[0])

    # Ensure physical consistency: PM10 >= PM2.5
    pm10_pred = max(pm10_pred, pm25_pred)

    print(json.dumps({
        "PM2_5":  round(pm25_pred, 2),
        "PM10":   round(pm10_pred, 2),
        "source": source   # "trained" or "fallback" — visible in /api/model-test
    }))

except (IndexError, json.JSONDecodeError) as e:
    print(json.dumps({"error": f"Bad input: {e}"}))
    sys.exit(1)
except Exception as e:
    print(json.dumps({"error": str(e)}))
=======
"""
predict.py
==========
Called by script.js (Node.js) via child_process.execFile:
    python3 predict.py '{"AOD": 0.5, "RH": 65, "WS": 2.3, "T_MERRA": 302}'

Outputs a single JSON line:
    {"PM2_5": 87.3, "PM10": 142.1}

Model priority:
    1. rf_pm25_model.joblib / rf_pm10_model.joblib  — your trained models (best accuracy)
    2. Fallback physics-based Random Forest          — trained on synthetic Delhi data
       generated from well-established empirical relationships. Used automatically
       when .joblib files are not found. No dataset required.
"""

import sys
import os
import json
import warnings
warnings.filterwarnings("ignore")

import numpy as np

FEATURES    = ["AOD", "RH", "WS", "T_MERRA"]
MODEL_PM25  = os.path.join(os.path.dirname(__file__), "rf_pm25_model.joblib")
MODEL_PM10  = os.path.join(os.path.dirname(__file__), "rf_pm10_model.joblib")


# ── Fallback: generate synthetic Delhi training data ─────────────────────────
# Based on published empirical relationships for the Indo-Gangetic Plain:
#   • PM2.5 increases with AOD and RH, decreases with wind speed
#   • Temperature inversion effect (peak pollution at ~295–300K)
#   • Sources: Hoff & Christopher (2009), Gupta et al. (2006), Kumar et al. (2015)

def generate_synthetic_data(n=3000, seed=42):
    rng = np.random.default_rng(seed)

    AOD    = rng.uniform(0.05, 2.5,  n)   # Delhi AOD range
    RH     = rng.uniform(20,   95,   n)   # % humidity
    WS     = rng.uniform(0.5,  8.0,  n)   # m/s wind speed
    T      = rng.uniform(275,  315,  n)   # Kelvin

    # PM2.5 empirical model (µg/m³)
    #   High AOD → high PM2.5 (primary driver)
    #   High RH  → hygroscopic growth of particles (increases apparent PM)
    #   High WS  → dispersion (decreases PM)
    #   Low T    → temperature inversion traps pollution
    inversion = np.clip(1.8 - (T - 275) / 30, 0.7, 1.8)
    pm25_base = (
        55  * AOD
        + 0.4 * RH
        - 5.5 * WS
        + 20  * inversion
        + rng.normal(0, 8, n)            # measurement noise
    )
    pm25_base = np.clip(pm25_base, 5, 500)

    # PM10 correlates with PM2.5 but also has additional coarse fraction
    pm10_base = (
        pm25_base * rng.uniform(1.5, 2.2, n)   # coarse-to-fine ratio
        + 0.3 * RH
        - 3.0 * WS
        + rng.normal(0, 12, n)
    )
    pm10_base = np.clip(pm10_base, pm25_base, 800)

    X  = np.column_stack([AOD, RH, WS, T])
    return X, pm25_base, pm10_base


def build_fallback_models():
    from sklearn.ensemble import RandomForestRegressor
    X, y25, y10 = generate_synthetic_data(n=4000)
    rf25 = RandomForestRegressor(n_estimators=100, max_depth=12, n_jobs=-1, random_state=42)
    rf10 = RandomForestRegressor(n_estimators=100, max_depth=12, n_jobs=-1, random_state=42)
    rf25.fit(X, y25)
    rf10.fit(X, y10)
    return rf25, rf10


# ── Load or build models ──────────────────────────────────────────────────────
try:
    import joblib
    models_exist = os.path.exists(MODEL_PM25) and os.path.exists(MODEL_PM10)

    if models_exist:
        rf_pm25 = joblib.load(MODEL_PM25)
        rf_pm10 = joblib.load(MODEL_PM10)
        source  = "trained"
    else:
        # No saved models — build fallback on first call, then cache in memory.
        # On subsequent calls within the same Node process lifetime (execFile spawns
        # a fresh Python process each time), we rebuild. For production, run
        # train_model.py to generate proper .joblib files.
        rf_pm25, rf_pm10 = build_fallback_models()
        source = "fallback"

except ImportError:
    # sklearn or joblib not installed
    print(json.dumps({"error": "scikit-learn and joblib required: pip install scikit-learn joblib"}))
    sys.exit(1)


# ── Parse input & predict ─────────────────────────────────────────────────────
try:
    input_data = json.loads(sys.argv[1])
    X = np.array([[input_data.get(f, 0) for f in FEATURES]])

    pm25_pred = float(rf_pm25.predict(X)[0])
    pm10_pred = float(rf_pm10.predict(X)[0])

    # Ensure physical consistency: PM10 >= PM2.5
    pm10_pred = max(pm10_pred, pm25_pred)

    print(json.dumps({
        "PM2_5":  round(pm25_pred, 2),
        "PM10":   round(pm10_pred, 2),
        "source": source   # "trained" or "fallback" — visible in /api/model-test
    }))

except (IndexError, json.JSONDecodeError) as e:
    print(json.dumps({"error": f"Bad input: {e}"}))
    sys.exit(1)
except Exception as e:
    print(json.dumps({"error": str(e)}))
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
    sys.exit(1)
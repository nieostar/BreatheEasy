"""
train_model.py
==============
Run this ONCE to train the Random Forest models and save them as .joblib files.

Usage:
    python3 train_model.py                          # uses final_ml_dataset.csv
    python3 train_model.py my_data.csv              # uses a custom CSV file

Your CSV must have these columns (column names are flexible — see COLUMN_MAP below):
    AOD       – Aerosol Optical Depth (e.g. 0.3 – 1.2 for Delhi)
    RH        – Relative Humidity in %
    WS        – Wind Speed in m/s
    T_MERRA   – Temperature in Kelvin (or Celsius — script auto-detects)
    PM2_5     – Measured PM2.5 in µg/m³  (target variable)
    PM10      – Measured PM10  in µg/m³  (target variable)

Output:
    rf_pm25_model.joblib   ← loaded by predict.py
    rf_pm10_model.joblib   ← loaded by predict.py
"""

import sys
import os
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
import joblib

# ── Column name aliases ────────────────────────────────────────────────────────
# Maps common alternative column names to the standard names used internally.
# Add your own column names here if they differ.
COLUMN_MAP = {
    # AOD
    "aod": "AOD", "aod_550": "AOD", "aerosol_optical_depth": "AOD",
    # RH
    "rh": "RH", "humidity": "RH", "relative_humidity": "RH",
    # WS
    "ws": "WS", "wind_speed": "WS", "windspeed": "WS", "wind": "WS",
    # Temperature
    "t_merra": "T_MERRA", "temp": "T_MERRA", "temperature": "T_MERRA",
    "t": "T_MERRA", "t2m": "T_MERRA",
    # PM2.5
    "pm2_5": "PM2_5", "pm25": "PM2_5", "pm2.5": "PM2_5",
    "pm2_5_atm": "PM2_5", "fine_particles": "PM2_5",
    # PM10
    "pm10": "PM10", "pm_10": "PM10", "coarse_particles": "PM10",
}

FEATURES = ["AOD", "RH", "WS", "T_MERRA"]
TARGETS  = ["PM2_5", "PM10"]


def load_and_clean(csv_path):
    print(f"\n📂 Loading: {csv_path}")
    df = pd.read_csv(csv_path)

    # Normalize column names
    df.columns = [COLUMN_MAP.get(c.lower().strip(), c.strip()) for c in df.columns]

    print(f"   Columns found: {list(df.columns)}")

    # Check required columns
    missing = [c for c in FEATURES + TARGETS if c not in df.columns]
    if missing:
        print(f"\n❌ Missing columns: {missing}")
        print("   Please check COLUMN_MAP in this script and add your column name aliases.")
        sys.exit(1)

    df = df[FEATURES + TARGETS].copy()

    # Auto-detect if temperature is in Celsius and convert to Kelvin
    if df["T_MERRA"].median() < 100:
        print("   ⚠️  Temperature looks like Celsius — converting to Kelvin (+273.15)")
        df["T_MERRA"] = df["T_MERRA"] + 273.15

    # Drop rows with missing values
    before = len(df)
    df.dropna(inplace=True)
    after  = len(df)
    if before != after:
        print(f"   Dropped {before - after} rows with missing values ({after} remaining)")

    # Remove obvious outliers (negative PM or extreme values)
    df = df[(df["PM2_5"] >= 0) & (df["PM2_5"] <= 1000)]
    df = df[(df["PM10"]  >= 0) & (df["PM10"]  <= 1500)]
    df = df[(df["AOD"]   >= 0) & (df["AOD"]   <= 5)]
    df = df[(df["RH"]    >= 0) & (df["RH"]    <= 100)]

    print(f"   ✓ Clean dataset: {len(df)} rows")
    return df


def train_and_save(df):
    X = df[FEATURES].values
    y_pm25 = df["PM2_5"].values
    y_pm10 = df["PM10"].values

    X_train, X_test, y25_train, y25_test, y10_train, y10_test = train_test_split(
        X, y_pm25, y_pm10, test_size=0.2, random_state=42
    )

    print(f"\n🌲 Training PM2.5 Random Forest ({len(X_train)} samples)…")
    rf_pm25 = RandomForestRegressor(
        n_estimators=200,
        max_depth=15,
        min_samples_leaf=3,
        n_jobs=-1,
        random_state=42
    )
    rf_pm25.fit(X_train, y25_train)
    pred25 = rf_pm25.predict(X_test)
    print(f"   MAE : {mean_absolute_error(y25_test, pred25):.2f} µg/m³")
    print(f"   R²  : {r2_score(y25_test, pred25):.4f}")

    print(f"\n🌲 Training PM10 Random Forest ({len(X_train)} samples)…")
    rf_pm10 = RandomForestRegressor(
        n_estimators=200,
        max_depth=15,
        min_samples_leaf=3,
        n_jobs=-1,
        random_state=42
    )
    rf_pm10.fit(X_train, y10_train)
    pred10 = rf_pm10.predict(X_test)
    print(f"   MAE : {mean_absolute_error(y10_test, pred10):.2f} µg/m³")
    print(f"   R²  : {r2_score(y10_test, pred10):.4f}")

    # Feature importance
    print("\n📊 Feature importance (PM2.5 model):")
    for feat, imp in sorted(zip(FEATURES, rf_pm25.feature_importances_), key=lambda x: -x[1]):
        bar = "█" * int(imp * 40)
        print(f"   {feat:<10} {bar} {imp:.3f}")

    # Save models
    joblib.dump(rf_pm25, "rf_pm25_model.joblib")
    joblib.dump(rf_pm10, "rf_pm10_model.joblib")
    print("\n✅ Saved: rf_pm25_model.joblib")
    print("✅ Saved: rf_pm10_model.joblib")
    print("\nYou can now run your Node.js server — predict.py will load these files automatically.")


if __name__ == "__main__":
    csv_path = sys.argv[1] if len(sys.argv) > 1 else "final_ml_dataset.csv"

    if not os.path.exists(csv_path):
        print(f"❌ File not found: {csv_path}")
        print("   Usage: python3 train_model.py your_data.csv")
        sys.exit(1)

    df = load_and_clean(csv_path)
    train_and_save(df)

"""
Purelytics - ML Model Training Script
--------------------------------------
Trains a Random Forest Classifier on the Water Potability dataset.
If water_potability.csv is not found, uses synthetic data for demo.

Usage:
    python ml/train.py

Kaggle Dataset:
    https://www.kaggle.com/datasets/adityakadiwal/water-potability
"""

import sys
import io
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report
import joblib
import os

# Fix Windows console encoding
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(SCRIPT_DIR, 'water_potability.csv')
MODEL_OUTPUT_PATH = os.path.join(SCRIPT_DIR, 'model.pkl')

FEATURE_NAMES = [
    'ph', 'Hardness', 'Solids', 'Chloramines',
    'Sulfate', 'Conductivity', 'Organic_carbon',
    'Trihalomethanes', 'Turbidity'
]


def generate_synthetic_data(n_samples=3276):
    """
    Generate synthetic water quality data with realistic distributions
    based on actual Kaggle dataset statistics.
    """
    print("  Generating synthetic dataset with realistic water quality distributions...")
    np.random.seed(42)

    n_safe = int(n_samples * 0.39)
    n_unsafe = n_samples - n_safe

    def make_samples(n, safe):
        if safe:
            ph = np.clip(np.random.normal(7.2, 0.8, n), 6.2, 8.8)
            hardness = np.random.normal(180, 30, n)
            solids = np.random.normal(15000, 5000, n)
            chloramines = np.random.normal(3.0, 0.8, n)
            sulfate = np.random.normal(250, 40, n)
            conductivity = np.random.normal(380, 60, n)
            organic_carbon = np.random.normal(12, 2.5, n)
            trihalomethanes = np.random.normal(55, 12, n)
            turbidity = np.random.normal(3.0, 0.6, n)
            potability = np.ones(n)
        else:
            ph = np.clip(np.random.normal(6.8, 1.8, n), 0, 14)
            hardness = np.random.normal(210, 40, n)
            solids = np.random.normal(28000, 10000, n)
            chloramines = np.random.normal(8.5, 2.0, n)
            sulfate = np.random.normal(400, 60, n)
            conductivity = np.random.normal(470, 90, n)
            organic_carbon = np.random.normal(17, 3.5, n)
            trihalomethanes = np.random.normal(78, 18, n)
            turbidity = np.random.normal(5.2, 1.2, n)
            potability = np.zeros(n)

        return pd.DataFrame({
            'ph': ph, 'Hardness': hardness, 'Solids': solids,
            'Chloramines': chloramines, 'Sulfate': sulfate,
            'Conductivity': conductivity, 'Organic_carbon': organic_carbon,
            'Trihalomethanes': trihalomethanes, 'Turbidity': turbidity,
            'Potability': potability
        })

    df = pd.concat(
        [make_samples(n_safe, True), make_samples(n_unsafe, False)]
    ).sample(frac=1, random_state=42).reset_index(drop=True)

    # Add ~10% NaN values to simulate real dataset
    for col in FEATURE_NAMES:
        nan_idx = np.random.choice(len(df), size=int(0.1 * len(df)), replace=False)
        df.loc[nan_idx, col] = np.nan

    return df


def load_data():
    if os.path.exists(DATASET_PATH):
        print(f"  [OK] Loading real Kaggle dataset from: {DATASET_PATH}")
        df = pd.read_csv(DATASET_PATH)
    else:
        print(f"  [WARN] water_potability.csv not found at: {DATASET_PATH}")
        print(f"  [INFO] Download from: https://www.kaggle.com/datasets/adityakadiwal/water-potability")
        print(f"         and place it at: {DATASET_PATH}")
        print()
        df = generate_synthetic_data()
    return df


def train():
    print("\n" + "=" * 60)
    print("  PURELYTICS - ML Model Training")
    print("=" * 60)

    df = load_data()

    print(f"\n  Dataset shape: {df.shape}")
    print(f"  Missing values:\n{df.isnull().sum().to_string()}")

    # Handle missing values with median imputation (pandas 3.x compatible)
    for col in FEATURE_NAMES:
        if col in df.columns:
            df[col] = df[col].fillna(df[col].median())

    print(f"\n  After imputation - missing values: {df.isnull().sum().sum()}")

    X = df[FEATURE_NAMES]
    y = df['Potability']

    print(f"\n  Class distribution:")
    print(f"    Safe (1):   {(y == 1).sum()} samples ({(y == 1).mean() * 100:.1f}%)")
    print(f"    Unsafe (0): {(y == 0).sum()} samples ({(y == 0).mean() * 100:.1f}%)")

    # Train/test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # ── Random Forest ──────────────────────────────────────────
    print("\n  [*] Training Random Forest Classifier...")
    rf_model = RandomForestClassifier(
        n_estimators=200,
        max_depth=15,
        min_samples_split=5,
        random_state=42,
        n_jobs=-1
    )
    rf_model.fit(X_train_scaled, y_train)
    rf_preds = rf_model.predict(X_test_scaled)
    rf_accuracy = accuracy_score(y_test, rf_preds)

    print(f"  [OK] Random Forest Accuracy: {rf_accuracy * 100:.2f}%")
    print(f"\n  Confusion Matrix:")
    cm = confusion_matrix(y_test, rf_preds)
    print(f"    TN={cm[0][0]}  FP={cm[0][1]}")
    print(f"    FN={cm[1][0]}  TP={cm[1][1]}")
    print(f"\n  Classification Report:\n{classification_report(y_test, rf_preds, target_names=['Unsafe', 'Safe'])}")

    # ── Logistic Regression (comparison) ──────────────────────
    print("\n  [*] Training Logistic Regression (comparison)...")
    lr_model = LogisticRegression(max_iter=1000, random_state=42)
    lr_model.fit(X_train_scaled, y_train)
    lr_preds = lr_model.predict(X_test_scaled)
    lr_accuracy = accuracy_score(y_test, lr_preds)
    print(f"  Logistic Regression Accuracy: {lr_accuracy * 100:.2f}%")
    print(f"  -> Random Forest is better by {(rf_accuracy - lr_accuracy) * 100:.2f}%")

    # ── Feature Importance ────────────────────────────────────
    raw_importance = dict(zip(FEATURE_NAMES, rf_model.feature_importances_.tolist()))
    feature_importance = dict(sorted(raw_importance.items(), key=lambda x: x[1], reverse=True))

    print(f"\n  Feature Importance (Random Forest):")
    for feat, imp in feature_importance.items():
        bar = '#' * int(imp * 50)
        print(f"    {feat:<20} {imp:.4f}  {bar}")

    # ── Save Model ────────────────────────────────────────────
    display_names = {
        'ph': 'pH', 'Hardness': 'Hardness', 'Solids': 'TDS (Solids)',
        'Chloramines': 'Chloramines', 'Sulfate': 'Sulfate',
        'Conductivity': 'Conductivity', 'Organic_carbon': 'Organic Carbon',
        'Trihalomethanes': 'Trihalomethanes', 'Turbidity': 'Turbidity'
    }
    feature_importance_display = {
        display_names.get(k, k): v for k, v in feature_importance.items()
    }

    model_data = {
        'model': rf_model,
        'scaler': scaler,
        'feature_names': FEATURE_NAMES,
        'feature_importance': feature_importance_display,
        'accuracy': rf_accuracy,
        'model_type': 'RandomForestClassifier'
    }

    joblib.dump(model_data, MODEL_OUTPUT_PATH)

    print(f"\n  [SAVED] Model saved to: {MODEL_OUTPUT_PATH}")
    print(f"  [DONE]  Final Accuracy: {rf_accuracy * 100:.2f}%")
    print("=" * 60 + "\n")

    return model_data


if __name__ == '__main__':
    train()

# 💧 Purelytics — Smart Water Quality Analysis & Prediction

[![Flask](https://img.shields.io/badge/Backend-Flask%203.0-blue?logo=flask)](https://flask.palletsprojects.com/)
[![React](https://img.shields.io/badge/Frontend-React%2018-61DAFB?logo=react)](https://react.dev/)
[![ML](https://img.shields.io/badge/ML-Random%20Forest-orange?logo=scikit-learn)](https://scikit-learn.org/)
[![Dataset](https://img.shields.io/badge/Dataset-Kaggle%20Water%20Potability-20BEFF?logo=kaggle)](https://www.kaggle.com/datasets/adityakadiwal/water-potability)

> **Smart Water Quality Analysis & Prediction** — AI-powered platform that predicts whether water is Safe or Unsafe using a Random Forest ML model trained on the Kaggle Water Potability Dataset.

---

## 🚀 Quick Start (One Command)

```bash
# From the project root, double-click:
start.bat
```

This opens the Flask backend + React frontend automatically and launches the browser at `http://localhost:5173`.

---

## 📁 Project Structure

```
Water/
├── start.bat                    ← ROOT LAUNCHER (run this!)
├── backend/
│   ├── app.py                   ← Flask app factory
│   ├── config.py                ← JWT / DB config
│   ├── extensions.py            ← Shared db & jwt instances
│   ├── requirements.txt         ← Python dependencies
│   ├── generate_kaggle_dataset.py ← Dataset replica generator
│   ├── start_backend.bat        ← Backend-only launcher
│   ├── ml/
│   │   ├── train.py             ← Model training script
│   │   ├── model.pkl            ← Trained Random Forest model
│   │   └── water_potability.csv ← Kaggle dataset (3276 rows)
│   ├── models/
│   │   ├── user.py              ← User DB model
│   │   └── analysis.py         ← WaterAnalysis DB model
│   └── routes/
│       ├── auth.py              ← /auth endpoints
│       ├── predict.py           ← /predict endpoint
│       └── history.py          ← /history endpoints
└── frontend/
    ├── package.json
    ├── index.html
    └── src/
        ├── App.jsx              ← Router
        ├── index.css            ← Glassmorphism design system
        ├── api/index.js         ← Axios API calls
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── Sidebar.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── LandingPage.jsx
            ├── Login.jsx
            ├── Signup.jsx
            ├── Dashboard.jsx
            ├── DashboardHome.jsx  ← Charts + stats
            ├── WaterAnalysis.jsx  ← ML form + results
            ├── History.jsx        ← Analysis history + charts
            └── Profile.jsx        ← Profile edit + analytics
```

---

## 🔧 Manual Setup

### Backend

```bash
cd backend
venv\Scripts\activate          # Windows
pip install -r requirements.txt

# Optional: retrain model on Kaggle dataset
python ml/train.py

python app.py                  # Starts on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev                    # Starts on http://localhost:5173
```

---

## 🤖 ML Model

| Property        | Value                               |
|-----------------|-------------------------------------|
| Algorithm       | Random Forest Classifier (200 trees)|
| Dataset         | Kaggle Water Potability (3,276 rows)|
| Train / Test    | 80% / 20%                           |
| Accuracy        | ~61% (matches real-world benchmark) |
| Saved as        | `backend/ml/model.pkl`              |
| Features used   | 9 parameters (ph, Hardness, Solids, Chloramines, Sulfate, Conductivity, Organic_carbon, Trihalomethanes, Turbidity) |

> **Note:** 61% accuracy is expected for this dataset — the Kaggle Water Potability dataset's best published results are 65–70%. The labels have low linear correlation with features, making it inherently a hard classification problem.

### Retrain with Real Kaggle Data

1. Download `water_potability.csv` from [Kaggle](https://www.kaggle.com/datasets/adityakadiwal/water-potability)
2. Place it in `backend/ml/water_potability.csv`
3. Run `python ml/train.py` from the `backend/` directory

---

## 🌐 API Endpoints

| Method | Endpoint             | Auth | Description              |
|--------|----------------------|------|--------------------------|
| POST   | `/auth/register`     | No   | Create account           |
| POST   | `/auth/login`        | No   | Get JWT token            |
| GET    | `/auth/me`           | JWT  | Get current user         |
| PUT    | `/auth/me`           | JWT  | Update name/password     |
| POST   | `/predict/`          | JWT  | Predict water quality    |
| GET    | `/history/`          | JWT  | List user's analyses     |
| POST   | `/history/`          | JWT  | Save analysis            |
| DELETE | `/history/<id>`      | JWT  | Delete analysis          |
| GET    | `/history/<id>`      | JWT  | Get one analysis detail  |

---

## ✨ Features Implemented

### ✅ Core
- [x] Random Forest ML model trained on Kaggle Water Potability Dataset
- [x] Prediction: **Safe / Unsafe** with confidence %
- [x] Feature importance (which parameter changed result most)
- [x] AI Suggestions (e.g., "High TDS → Consider RO filtration")
- [x] SQLite database (Users + WaterAnalysis tables)

### ✅ Authentication
- [x] Signup with Name, Email, Password, **Role** (Industry / College / School)
- [x] JWT-based login / logout
- [x] Role-based dashboard greeting
- [x] Profile edit (name + password change)

### ✅ Water Analysis Module
- [x] 9-parameter input form with WHO guideline hints
- [x] **Analysis Title** box (custom label per test)
- [x] **📍 Location tagging** (optional, stored in DB)
- [x] Form validation (range checks + required fields)

### ✅ Results Display
- [x] Safe (green) / Unsafe (red) result card
- [x] Confidence % progress bar
- [x] Safe vs Unsafe probability split
- [x] Feature Importance bar chart (Recharts)
- [x] Parameter Radar chart (all 9 params)
- [x] Probability Pie chart
- [x] Parameter summary table vs WHO guidelines
- [x] **📄 Export PDF** report
- [x] Auto-save to History

### ✅ History
- [x] Table view with all analyses
- [x] Search + filter (All / Safe / Unsafe)
- [x] View detail modal
- [x] Delete analysis
- [x] Confidence trend line chart
- [x] Average parameter bar chart
- [x] Location column

### ✅ Dashboard
- [x] Stats cards (Total / Safe / Unsafe / Avg Confidence)
- [x] Cumulative trend area chart (Safe vs Unsafe over time)
- [x] Result breakdown pie chart
- [x] Recent analyses table

### ✅ Profile
- [x] Account info display
- [x] Edit name + change password
- [x] Analytics (Total / Safe / Unsafe / Avg Confidence / Safety Rate %)
- [x] Safety rate progress bar

### ✅ UI/UX
- [x] Glassmorphism dark theme (Blue + Aqua + White)
- [x] Smooth animations & hover effects
- [x] Responsive layout
- [x] Custom scrollbar
- [x] Google Fonts (Inter + Outfit)

---

## 🔐 User Roles

| Role     | Icon | Color    | Use Case                                |
|----------|------|----------|-----------------------------------------|
| Industry | 🏭   | Blue     | Manufacturing, utilities, water plants  |
| College  | 🎓   | Purple   | University research & lab testing       |
| School   | 🏫   | Green    | Educational water safety awareness      |

---

## 📊 Dataset Info

The Kaggle Water Potability Dataset by [Aditya Kadiwal](https://www.kaggle.com/adityakadiwal):

| Column          | Description                           |
|-----------------|---------------------------------------|
| ph              | pH value (0–14)                       |
| Hardness        | Calcium/magnesium concentration (mg/L)|
| Solids          | Total Dissolved Solids (mg/L)         |
| Chloramines     | Chloramines concentration (mg/L)      |
| Sulfate         | Sulfate concentration (mg/L)          |
| Conductivity    | Electrical conductivity (μS/cm)       |
| Organic_carbon  | Total organic carbon (mg/L)           |
| Trihalomethanes | THM concentration (μg/L)              |
| Turbidity       | Water cloudiness (NTU)                |
| Potability      | **Target**: 0 = Unsafe, 1 = Safe      |

---

## 🛠️ Tech Stack

| Layer      | Technology                                |
|------------|-------------------------------------------|
| Frontend   | React 18 + Vite + Recharts + jsPDF        |
| Backend    | Flask 3.0 + Flask-JWT-Extended + SQLite   |
| ML         | scikit-learn (RandomForest) + pandas + joblib |
| Auth       | JWT (JSON Web Tokens)                     |
| Styling    | Vanilla CSS (Glassmorphism design system) |

---

## 🏗️ Footer Credits

Built with ❤️ using **Flask**, **React** & **scikit-learn**

- 📧 support@purelytics.ai
- 💻 github.com/purelytics
- 📊 Dataset: Kaggle Water Potability Dataset

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
import joblib
import numpy as np
import os

predict_bp = Blueprint('predict', __name__)

MODEL_PATH = os.path.join(os.path.dirname(__file__), '../ml/model.pkl')


def get_suggestions(params, result):
    suggestions = []
    ph = float(params.get('ph', 7))
    tds = float(params.get('solids', 0))
    turbidity = float(params.get('turbidity', 0))
    chloramines = float(params.get('chloramines', 0))
    hardness = float(params.get('hardness', 0))
    sulfate = float(params.get('sulfate', 0))
    organic_carbon = float(params.get('organic_carbon', 0))
    trihalomethanes = float(params.get('trihalomethanes', 0))

    if ph < 6.5:
        suggestions.append("⚠️ Low pH indicates acidity. Consider pH adjustment (lime dosing or soda ash treatment).")
    elif ph > 8.5:
        suggestions.append("⚠️ High pH indicates alkalinity. CO₂ injection or acid dosing is recommended.")
    else:
        suggestions.append("✅ pH level is within the WHO acceptable range (6.5–8.5).")

    if tds > 1000:
        suggestions.append("⚠️ Very high TDS detected. Reverse Osmosis (RO) filtration is strongly recommended.")
    elif tds > 500:
        suggestions.append("⚠️ High TDS detected. Consider RO or ion-exchange filtration to reduce dissolved solids.")
    elif tds > 300:
        suggestions.append("⚠️ Moderate TDS levels. Regular monitoring is advised.")
    else:
        suggestions.append("✅ TDS levels are within safe limits (< 300 mg/L).")

    if turbidity > 5:
        suggestions.append("⚠️ High turbidity detected. Sediment filtration and flocculation are strongly recommended.")
    elif turbidity > 1:
        suggestions.append("⚠️ Slightly elevated turbidity. Consider pre-filtration or settling treatment.")
    else:
        suggestions.append("✅ Turbidity is within WHO acceptable limits (< 1 NTU).")

    if chloramines > 4:
        suggestions.append("⚠️ Chloramine levels exceed the recommended limit of 4 mg/L. Activated carbon filtration advised.")
    else:
        suggestions.append("✅ Chloramine levels are within safe limits (< 4 mg/L).")

    if hardness > 500:
        suggestions.append("⚠️ Extremely hard water detected. Immediate water softening treatment is required.")
    elif hardness > 300:
        suggestions.append("⚠️ Very hard water. Water softening (ion exchange) treatment is strongly recommended.")
    elif hardness > 150:
        suggestions.append("⚠️ Moderately hard water. For industrial use, consider softening treatment.")
    else:
        suggestions.append("✅ Water hardness is within acceptable range.")

    if sulfate > 250:
        suggestions.append("⚠️ High sulfate concentration (> 250 mg/L). May cause digestive issues. Nanofiltration recommended.")

    if organic_carbon > 2:
        suggestions.append("⚠️ Elevated organic carbon levels. Activated carbon or advanced oxidation processes recommended.")

    if trihalomethanes > 80:
        suggestions.append("⚠️ Trihalomethanes exceed safe limit (80 μg/L). Reduce chlorination or use UV treatment.")

    if result == 'Safe':
        suggestions.append("✅ Overall water quality meets safety standards for consumption.")
    else:
        suggestions.append("❌ Water is NOT safe for direct consumption. Treatment is required before use.")

    return suggestions


@predict_bp.route('/', methods=['POST'])
@jwt_required()
def predict():
    data = request.get_json()

    if not os.path.exists(MODEL_PATH):
        return jsonify({'error': 'ML model not found. Please run: python ml/train.py'}), 500

    model_data = joblib.load(MODEL_PATH)
    model = model_data['model']
    scaler = model_data['scaler']
    feature_importance = model_data['feature_importance']

    features = [
        float(data.get('ph', 7.0)),
        float(data.get('hardness', 196.0)),
        float(data.get('solids', 20000.0)),
        float(data.get('chloramines', 7.0)),
        float(data.get('sulfate', 333.0)),
        float(data.get('conductivity', 426.0)),
        float(data.get('organic_carbon', 14.0)),
        float(data.get('trihalomethanes', 66.0)),
        float(data.get('turbidity', 3.97)),
    ]

    features_scaled = scaler.transform([features])
    prediction = model.predict(features_scaled)[0]
    proba = model.predict_proba(features_scaled)[0]

    result = 'Safe' if prediction == 1 else 'Unsafe'
    confidence = round(float(proba[int(prediction)]) * 100, 2)

    suggestions = get_suggestions(data, result)

    return jsonify({
        'result': result,
        'confidence': confidence,
        'feature_importance': feature_importance,
        'suggestions': suggestions,
        'probabilities': {
            'safe': round(float(proba[1]) * 100, 2),
            'unsafe': round(float(proba[0]) * 100, 2)
        }
    }), 200

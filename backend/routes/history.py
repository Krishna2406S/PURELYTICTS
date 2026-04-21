from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.analysis import WaterAnalysis
import json

history_bp = Blueprint('history', __name__)


@history_bp.route('/', methods=['POST'])
@jwt_required()
def save_analysis():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    analysis = WaterAnalysis(
        user_id=user_id,
        title=data.get('title', 'Untitled Analysis'),
        ph=data.get('ph'),
        hardness=data.get('hardness'),
        solids=data.get('solids'),
        chloramines=data.get('chloramines'),
        sulfate=data.get('sulfate'),
        conductivity=data.get('conductivity'),
        organic_carbon=data.get('organic_carbon'),
        trihalomethanes=data.get('trihalomethanes'),
        turbidity=data.get('turbidity'),
        location=data.get('location', ''),
        result=data.get('result'),
        confidence=data.get('confidence'),
        suggestions=json.dumps(data.get('suggestions', [])),
        feature_importance=json.dumps(data.get('feature_importance', {}))
    )

    db.session.add(analysis)
    db.session.commit()

    return jsonify({'message': 'Analysis saved', 'analysis': analysis.to_dict()}), 201


@history_bp.route('/', methods=['GET'])
@jwt_required()
def get_history():
    user_id = int(get_jwt_identity())
    analyses = WaterAnalysis.query.filter_by(user_id=user_id).order_by(
        WaterAnalysis.created_at.desc()
    ).all()
    return jsonify({'analyses': [a.to_dict() for a in analyses]}), 200


@history_bp.route('/<int:analysis_id>', methods=['DELETE'])
@jwt_required()
def delete_analysis(analysis_id):
    user_id = int(get_jwt_identity())
    analysis = WaterAnalysis.query.filter_by(id=analysis_id, user_id=user_id).first()

    if not analysis:
        return jsonify({'error': 'Analysis not found'}), 404

    db.session.delete(analysis)
    db.session.commit()

    return jsonify({'message': 'Analysis deleted'}), 200


@history_bp.route('/<int:analysis_id>', methods=['GET'])
@jwt_required()
def get_analysis(analysis_id):
    user_id = int(get_jwt_identity())
    analysis = WaterAnalysis.query.filter_by(id=analysis_id, user_id=user_id).first()

    if not analysis:
        return jsonify({'error': 'Analysis not found'}), 404

    return jsonify({'analysis': analysis.to_dict()}), 200

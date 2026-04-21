from extensions import db
from datetime import datetime
import json


class WaterAnalysis(db.Model):
    __tablename__ = 'water_analyses'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    ph = db.Column(db.Float)
    hardness = db.Column(db.Float)
    solids = db.Column(db.Float)
    chloramines = db.Column(db.Float)
    sulfate = db.Column(db.Float)
    conductivity = db.Column(db.Float)
    organic_carbon = db.Column(db.Float)
    trihalomethanes = db.Column(db.Float)
    turbidity = db.Column(db.Float)
    location = db.Column(db.String(200), nullable=True)
    result = db.Column(db.String(10))
    confidence = db.Column(db.Float)
    suggestions = db.Column(db.Text)
    feature_importance = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'ph': self.ph,
            'hardness': self.hardness,
            'solids': self.solids,
            'chloramines': self.chloramines,
            'sulfate': self.sulfate,
            'conductivity': self.conductivity,
            'organic_carbon': self.organic_carbon,
            'trihalomethanes': self.trihalomethanes,
            'turbidity': self.turbidity,
            'location': self.location,
            'result': self.result,
            'confidence': self.confidence,
            'suggestions': json.loads(self.suggestions) if self.suggestions else [],
            'feature_importance': json.loads(self.feature_importance) if self.feature_importance else {},
            'created_at': self.created_at.isoformat()
        }

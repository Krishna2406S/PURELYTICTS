# extensions.py — shared Flask extensions
# All blueprints/models import db and jwt from here,
# NOT from app.py, to avoid circular imports.
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager

db = SQLAlchemy()
jwt = JWTManager()

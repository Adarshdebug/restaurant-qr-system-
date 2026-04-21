from pathlib import Path

from flask import Flask, jsonify, send_file
from flask_cors import CORS

from config import Config

from .extensions import db, jwt
from .models import Admin, RestaurantTable
from .routes.admin import admin_bp
from .routes.customer import customer_bp
from .routes.restaurant import restaurant_bp


def create_app():
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(Config)

    Path(app.instance_path).mkdir(parents=True, exist_ok=True)
    Path(app.config['QR_STORAGE']).mkdir(parents=True, exist_ok=True)

    CORS(app)
    db.init_app(app)
    jwt.init_app(app)

    app.register_blueprint(admin_bp)
    app.register_blueprint(restaurant_bp)
    app.register_blueprint(customer_bp)

    @app.get('/api/health')
    def health_check():
        return jsonify({'status': 'ok'})

    @app.get('/api/public/qr/<int:restaurant_id>/<int:table_number>')
    def get_table_qr_image(restaurant_id, table_number):
        table = RestaurantTable.query.filter_by(restaurant_id=restaurant_id, table_number=table_number).first()
        if not table:
            return jsonify({'error': 'QR not found'}), 404

        path = Path(table.qr_image_path)
        if not path.exists():
            return jsonify({'error': 'QR image file missing'}), 404

        return send_file(path, mimetype='image/png')

    return app


def seed_default_admin(app):
    with app.app_context():
        admin = Admin.query.filter_by(email=app.config['ADMIN_EMAIL']).first()
        if admin is None:
            admin = Admin(email=app.config['ADMIN_EMAIL'], is_active=True)
            admin.set_password(app.config['ADMIN_PASSWORD'])
            db.session.add(admin)
            db.session.commit()

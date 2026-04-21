import secrets
import string

from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, jwt_required

from ..extensions import db
from ..models import Admin, Restaurant, RestaurantTable
from ..utils.auth import role_required
from ..utils.qr import generate_table_qr

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')


@admin_bp.post('/login')
def admin_login():
    data = request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    admin = Admin.query.filter_by(email=email, is_active=True).first()
    if not admin or not admin.check_password(password):
        return jsonify({'error': 'Invalid credentials'}), 401

    token = create_access_token(
        identity=str(admin.id),
        additional_claims={'role': 'admin', 'admin_id': admin.id},
    )
    return jsonify({'token': token, 'admin': {'id': admin.id, 'email': admin.email}})


def _generate_login_id(restaurant_name: str) -> str:
    prefix = ''.join(ch.lower() for ch in restaurant_name if ch.isalnum())[:8] or 'resto'
    candidate = f"{prefix}{secrets.randbelow(9000) + 1000}"
    while Restaurant.query.filter_by(login_id=candidate).first() is not None:
        candidate = f"{prefix}{secrets.randbelow(9000) + 1000}"
    return candidate


def _generate_password(length=10) -> str:
    charset = string.ascii_letters + string.digits
    return ''.join(secrets.choice(charset) for _ in range(length))


@admin_bp.get('/restaurants')
@jwt_required()
@role_required('admin')
def list_restaurants():
    restaurants = Restaurant.query.order_by(Restaurant.created_at.desc()).all()
    data = []
    for restaurant in restaurants:
        data.append(
            {
                'id': restaurant.id,
                'name': restaurant.name,
                'login_id': restaurant.login_id,
                'is_active': restaurant.is_active,
                'table_count': len(restaurant.tables),
                'created_at': restaurant.created_at.isoformat(),
            }
        )
    return jsonify(data)


@admin_bp.post('/restaurants')
@jwt_required()
@role_required('admin')
def create_restaurant():
    data = request.get_json(silent=True) or {}
    name = (data.get('name') or '').strip()
    table_count = data.get('table_count', 0)

    if not name:
        return jsonify({'error': 'Restaurant name is required'}), 400

    try:
        table_count = int(table_count)
    except (TypeError, ValueError):
        return jsonify({'error': 'table_count must be a number'}), 400

    if table_count <= 0:
        return jsonify({'error': 'table_count must be greater than 0'}), 400

    login_id = _generate_login_id(name)
    raw_password = _generate_password()

    try:
        restaurant = Restaurant(name=name, login_id=login_id, is_active=True)
        restaurant.set_password(raw_password)
        db.session.add(restaurant)
        db.session.flush()

        created_tables = []
        for number in range(1, table_count + 1):
            qr_url, image_path = generate_table_qr(restaurant.id, number)
            table = RestaurantTable(
                restaurant_id=restaurant.id,
                table_number=number,
                qr_url=qr_url,
                qr_image_path=image_path,
            )
            db.session.add(table)
            created_tables.append(
                {
                    'table_number': number,
                    'qr_url': qr_url,
                    'qr_image_path': image_path,
                }
            )

        db.session.commit()
    except Exception as exc:
        db.session.rollback()
        return jsonify({'error': f'Failed to create restaurant: {str(exc)}'}), 500

    return (
        jsonify(
            {
                'message': 'Restaurant created successfully',
                'restaurant': {
                    'id': restaurant.id,
                    'name': restaurant.name,
                    'login_id': restaurant.login_id,
                    'is_active': restaurant.is_active,
                    'table_count': table_count,
                },
                'credentials': {'login_id': login_id, 'password': raw_password},
                'tables': created_tables,
            }
        ),
        201,
    )


@admin_bp.patch('/restaurants/<int:restaurant_id>/status')
@jwt_required()
@role_required('admin')
def update_restaurant_status(restaurant_id):
    data = request.get_json(silent=True) or {}
    is_active = data.get('is_active')

    if not isinstance(is_active, bool):
        return jsonify({'error': 'is_active must be boolean'}), 400

    restaurant = Restaurant.query.get(restaurant_id)
    if not restaurant:
        return jsonify({'error': 'Restaurant not found'}), 404

    restaurant.is_active = is_active
    db.session.commit()

    return jsonify({'message': 'Restaurant status updated', 'is_active': restaurant.is_active})


@admin_bp.get('/restaurants/<int:restaurant_id>/tables')
@jwt_required()
@role_required('admin')
def get_restaurant_tables(restaurant_id):
    restaurant = Restaurant.query.get(restaurant_id)
    if not restaurant:
        return jsonify({'error': 'Restaurant not found'}), 404

    tables = RestaurantTable.query.filter_by(restaurant_id=restaurant.id).order_by(RestaurantTable.table_number.asc()).all()
    payload = [
        {
            'id': table.id,
            'restaurant_id': table.restaurant_id,
            'table_number': table.table_number,
            'qr_url': table.qr_url,
            'qr_image_path': table.qr_image_path,
        }
        for table in tables
    ]
    return jsonify({'restaurant': {'id': restaurant.id, 'name': restaurant.name}, 'tables': payload})

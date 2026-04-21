from datetime import datetime

from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, jwt_required
from sqlalchemy import func

from ..extensions import db
from ..models import MenuCategory, MenuItem, Order, OrderItem, Restaurant, RestaurantTable
from ..utils.auth import get_current_restaurant_id, role_required

restaurant_bp = Blueprint('restaurant', __name__, url_prefix='/api/restaurant')

VALID_ORDER_STATUSES = {'Pending', 'Preparing', 'Served', 'Paid'}
VALID_PAYMENT_METHODS = {'Cash', 'UPI'}


@restaurant_bp.post('/login')
def restaurant_login():
    data = request.get_json(silent=True) or {}
    login_id = (data.get('login_id') or '').strip()
    password = data.get('password') or ''

    restaurant = Restaurant.query.filter_by(login_id=login_id).first()
    if not restaurant or not restaurant.check_password(password):
        return jsonify({'error': 'Invalid credentials'}), 401

    if not restaurant.is_active:
        return jsonify({'error': 'Restaurant is deactivated by admin'}), 403

    token = create_access_token(
        identity=str(restaurant.id),
        additional_claims={'role': 'restaurant', 'restaurant_id': restaurant.id},
    )
    return jsonify(
        {
            'token': token,
            'restaurant': {
                'id': restaurant.id,
                'name': restaurant.name,
                'login_id': restaurant.login_id,
            },
        }
    )


@restaurant_bp.get('/dashboard')
@jwt_required()
@role_required('restaurant')
def dashboard():
    restaurant_id = get_current_restaurant_id()
    if not restaurant_id:
        return jsonify({'error': 'Invalid token'}), 401

    total_orders = Order.query.filter_by(restaurant_id=restaurant_id).count()
    total_revenue = (
        db.session.query(func.sum(Order.total_amount))
        .filter(Order.restaurant_id == restaurant_id, Order.status == 'Paid')
        .scalar()
        or 0
    )

    active_table_count = (
        db.session.query(func.count(func.distinct(Order.table_number)))
        .filter(Order.restaurant_id == restaurant_id, Order.status.in_(['Pending', 'Preparing', 'Served']))
        .scalar()
        or 0
    )

    return jsonify(
        {
            'total_orders': total_orders,
            'total_revenue': round(total_revenue, 2),
            'active_tables': active_table_count,
        }
    )


def _serialize_order(order: Order):
    return {
        'id': order.id,
        'restaurant_id': order.restaurant_id,
        'table_number': order.table_number,
        'status': order.status,
        'total_amount': order.total_amount,
        'payment_method': order.payment_method,
        'paid_at': order.paid_at.isoformat() if order.paid_at else None,
        'created_at': order.created_at.isoformat(),
        'items': [
            {
                'id': item.id,
                'menu_item_id': item.menu_item_id,
                'item_name': item.item_name,
                'quantity': item.quantity,
                'price': item.price,
                'line_total': round(item.quantity * item.price, 2),
            }
            for item in order.items
        ],
    }


@restaurant_bp.get('/orders')
@jwt_required()
@role_required('restaurant')
def get_orders():
    restaurant_id = get_current_restaurant_id()
    status = request.args.get('status')

    query = Order.query.filter_by(restaurant_id=restaurant_id)
    if status:
        query = query.filter(Order.status == status)

    orders = query.order_by(Order.created_at.desc()).all()
    return jsonify([_serialize_order(order) for order in orders])


@restaurant_bp.patch('/orders/<int:order_id>/status')
@jwt_required()
@role_required('restaurant')
def update_order_status(order_id):
    restaurant_id = get_current_restaurant_id()
    data = request.get_json(silent=True) or {}
    new_status = data.get('status')

    if new_status not in VALID_ORDER_STATUSES:
        return jsonify({'error': f'status must be one of {sorted(VALID_ORDER_STATUSES)}'}), 400

    order = Order.query.filter_by(id=order_id, restaurant_id=restaurant_id).first()
    if not order:
        return jsonify({'error': 'Order not found'}), 404

    if order.status == 'Paid':
        return jsonify({'error': 'Paid order status cannot be changed'}), 400

    order.status = new_status
    if new_status == 'Paid' and not order.paid_at:
        order.paid_at = datetime.utcnow()
    db.session.commit()

    return jsonify({'message': 'Order status updated', 'order': _serialize_order(order)})


@restaurant_bp.post('/orders/<int:order_id>/bill')
@jwt_required()
@role_required('restaurant')
def generate_bill(order_id):
    restaurant_id = get_current_restaurant_id()
    order = Order.query.filter_by(id=order_id, restaurant_id=restaurant_id).first()
    if not order:
        return jsonify({'error': 'Order not found'}), 404

    subtotal = sum(item.quantity * item.price for item in order.items)
    order.total_amount = round(subtotal, 2)
    db.session.commit()

    return jsonify(
        {
            'invoice': {
                'invoice_no': f"INV-{order.id:06d}",
                'order_id': order.id,
                'table_number': order.table_number,
                'created_at': order.created_at.isoformat(),
                'status': order.status,
                'items': [
                    {
                        'name': item.item_name,
                        'quantity': item.quantity,
                        'price': item.price,
                        'line_total': round(item.quantity * item.price, 2),
                    }
                    for item in order.items
                ],
                'total': order.total_amount,
            }
        }
    )


@restaurant_bp.post('/orders/<int:order_id>/pay')
@jwt_required()
@role_required('restaurant')
def mark_payment(order_id):
    restaurant_id = get_current_restaurant_id()
    data = request.get_json(silent=True) or {}
    payment_method = data.get('payment_method')

    if payment_method not in VALID_PAYMENT_METHODS:
        return jsonify({'error': f'payment_method must be one of {sorted(VALID_PAYMENT_METHODS)}'}), 400

    order = Order.query.filter_by(id=order_id, restaurant_id=restaurant_id).first()
    if not order:
        return jsonify({'error': 'Order not found'}), 404

    if order.total_amount <= 0:
        order.total_amount = round(sum(item.quantity * item.price for item in order.items), 2)

    order.status = 'Paid'
    order.payment_method = payment_method
    order.paid_at = datetime.utcnow()
    db.session.commit()

    return jsonify({'message': 'Payment completed', 'order': _serialize_order(order)})


@restaurant_bp.get('/menu/categories')
@jwt_required()
@role_required('restaurant')
def get_categories():
    restaurant_id = get_current_restaurant_id()
    categories = MenuCategory.query.filter_by(restaurant_id=restaurant_id).order_by(MenuCategory.name.asc()).all()
    return jsonify([{'id': c.id, 'name': c.name} for c in categories])


@restaurant_bp.post('/menu/categories')
@jwt_required()
@role_required('restaurant')
def create_category():
    restaurant_id = get_current_restaurant_id()
    data = request.get_json(silent=True) or {}
    name = (data.get('name') or '').strip()

    if not name:
        return jsonify({'error': 'Category name is required'}), 400

    existing = MenuCategory.query.filter_by(restaurant_id=restaurant_id, name=name).first()
    if existing:
        return jsonify({'error': 'Category already exists'}), 409

    category = MenuCategory(restaurant_id=restaurant_id, name=name)
    db.session.add(category)
    db.session.commit()

    return jsonify({'id': category.id, 'name': category.name}), 201


@restaurant_bp.get('/menu/items')
@jwt_required()
@role_required('restaurant')
def get_menu_items():
    restaurant_id = get_current_restaurant_id()
    items = MenuItem.query.filter_by(restaurant_id=restaurant_id).order_by(MenuItem.created_at.desc()).all()
    return jsonify(
        [
            {
                'id': item.id,
                'name': item.name,
                'description': item.description,
                'price': item.price,
                'is_available': item.is_available,
                'category_id': item.category_id,
                'category_name': item.category.name if item.category else None,
            }
            for item in items
        ]
    )


@restaurant_bp.post('/menu/items')
@jwt_required()
@role_required('restaurant')
def create_menu_item():
    restaurant_id = get_current_restaurant_id()
    data = request.get_json(silent=True) or {}

    name = (data.get('name') or '').strip()
    description = (data.get('description') or '').strip()
    category_id = data.get('category_id')
    price = data.get('price')
    is_available = data.get('is_available', True)

    if not name:
        return jsonify({'error': 'Item name is required'}), 400

    category = MenuCategory.query.filter_by(id=category_id, restaurant_id=restaurant_id).first()
    if not category:
        return jsonify({'error': 'Invalid category'}), 400

    try:
        price = float(price)
    except (TypeError, ValueError):
        return jsonify({'error': 'price must be a number'}), 400

    if price <= 0:
        return jsonify({'error': 'price must be greater than 0'}), 400

    item = MenuItem(
        restaurant_id=restaurant_id,
        category_id=category.id,
        name=name,
        description=description,
        price=price,
        is_available=bool(is_available),
    )
    db.session.add(item)
    db.session.commit()

    return jsonify({'message': 'Menu item created', 'id': item.id}), 201


@restaurant_bp.put('/menu/items/<int:item_id>')
@jwt_required()
@role_required('restaurant')
def update_menu_item(item_id):
    restaurant_id = get_current_restaurant_id()
    item = MenuItem.query.filter_by(id=item_id, restaurant_id=restaurant_id).first()
    if not item:
        return jsonify({'error': 'Menu item not found'}), 404

    data = request.get_json(silent=True) or {}

    if 'name' in data:
        name = (data.get('name') or '').strip()
        if not name:
            return jsonify({'error': 'name cannot be empty'}), 400
        item.name = name

    if 'description' in data:
        item.description = (data.get('description') or '').strip()

    if 'category_id' in data:
        category = MenuCategory.query.filter_by(id=data.get('category_id'), restaurant_id=restaurant_id).first()
        if not category:
            return jsonify({'error': 'Invalid category'}), 400
        item.category_id = category.id

    if 'price' in data:
        try:
            price = float(data.get('price'))
        except (TypeError, ValueError):
            return jsonify({'error': 'price must be a number'}), 400
        if price <= 0:
            return jsonify({'error': 'price must be greater than 0'}), 400
        item.price = price

    if 'is_available' in data:
        item.is_available = bool(data.get('is_available'))

    db.session.commit()
    return jsonify({'message': 'Menu item updated'})


@restaurant_bp.delete('/menu/items/<int:item_id>')
@jwt_required()
@role_required('restaurant')
def delete_menu_item(item_id):
    restaurant_id = get_current_restaurant_id()
    item = MenuItem.query.filter_by(id=item_id, restaurant_id=restaurant_id).first()
    if not item:
        return jsonify({'error': 'Menu item not found'}), 404

    db.session.delete(item)
    db.session.commit()
    return jsonify({'message': 'Menu item deleted'})


@restaurant_bp.get('/tables')
@jwt_required()
@role_required('restaurant')
def get_tables():
    restaurant_id = get_current_restaurant_id()
    tables = RestaurantTable.query.filter_by(restaurant_id=restaurant_id).order_by(RestaurantTable.table_number.asc()).all()
    return jsonify(
        [
            {
                'id': table.id,
                'restaurant_id': table.restaurant_id,
                'table_number': table.table_number,
                'qr_url': table.qr_url,
                'qr_image_path': table.qr_image_path,
            }
            for table in tables
        ]
    )

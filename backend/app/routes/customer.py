from flask import Blueprint, jsonify, request

from app.extensions import db
from app.models import MenuCategory, MenuItem, Order, OrderItem, Restaurant, RestaurantTable

customer_bp = Blueprint('customer', __name__, url_prefix='/api/customer')


@customer_bp.get('/menu')
def get_customer_menu():
    restaurant_id = request.args.get('restaurant_id')

    try:
        restaurant_id = int(restaurant_id)
    except (TypeError, ValueError):
        return jsonify({'error': 'restaurant_id is required'}), 400

    restaurant = Restaurant.query.filter_by(id=restaurant_id, is_active=True).first()
    if not restaurant:
        return jsonify({'error': 'Restaurant not found or inactive'}), 404

    categories = MenuCategory.query.filter_by(restaurant_id=restaurant_id).order_by(MenuCategory.name.asc()).all()
    items = MenuItem.query.filter_by(restaurant_id=restaurant_id, is_available=True).order_by(MenuItem.name.asc()).all()

    by_category = {}
    for category in categories:
        by_category[category.id] = {'id': category.id, 'name': category.name, 'items': []}

    for item in items:
        record = {
            'id': item.id,
            'name': item.name,
            'description': item.description,
            'price': item.price,
            'category_id': item.category_id,
        }
        if item.category_id not in by_category:
            by_category[item.category_id] = {'id': item.category_id, 'name': 'Other', 'items': []}
        by_category[item.category_id]['items'].append(record)

    return jsonify(
        {
            'restaurant': {'id': restaurant.id, 'name': restaurant.name},
            'categories': list(by_category.values()),
        }
    )


@customer_bp.post('/order')
def place_customer_order():
    data = request.get_json(silent=True) or {}
    restaurant_id = data.get('restaurant_id')
    table_number = data.get('table_number')
    items = data.get('items', [])

    try:
        restaurant_id = int(restaurant_id)
        table_number = int(table_number)
    except (TypeError, ValueError):
        return jsonify({'error': 'restaurant_id and table_number must be valid numbers'}), 400

    restaurant = Restaurant.query.filter_by(id=restaurant_id, is_active=True).first()
    if not restaurant:
        return jsonify({'error': 'Restaurant not found or inactive'}), 404

    table_exists = RestaurantTable.query.filter_by(restaurant_id=restaurant_id, table_number=table_number).first()
    if not table_exists:
        return jsonify({'error': 'Invalid table number for this restaurant'}), 400

    if not isinstance(items, list) or len(items) == 0:
        return jsonify({'error': 'items must be a non-empty array'}), 400

    order = Order(restaurant_id=restaurant_id, table_number=table_number, status='Pending', total_amount=0)
    db.session.add(order)
    db.session.flush()

    total_amount = 0

    for raw_item in items:
        menu_item_id = raw_item.get('menu_item_id')
        quantity = raw_item.get('quantity', 1)

        try:
            menu_item_id = int(menu_item_id)
            quantity = int(quantity)
        except (TypeError, ValueError):
            db.session.rollback()
            return jsonify({'error': 'menu_item_id and quantity must be valid numbers'}), 400

        if quantity <= 0:
            db.session.rollback()
            return jsonify({'error': 'quantity must be greater than 0'}), 400

        menu_item = MenuItem.query.filter_by(id=menu_item_id, restaurant_id=restaurant_id, is_available=True).first()
        if not menu_item:
            db.session.rollback()
            return jsonify({'error': f'Invalid or unavailable menu item: {menu_item_id}'}), 400

        order_item = OrderItem(
            order_id=order.id,
            menu_item_id=menu_item.id,
            item_name=menu_item.name,
            quantity=quantity,
            price=menu_item.price,
        )
        db.session.add(order_item)
        total_amount += menu_item.price * quantity

    order.total_amount = round(total_amount, 2)
    db.session.commit()

    return (
        jsonify(
            {
                'message': 'Order placed successfully',
                'order_id': order.id,
                'table_number': order.table_number,
                'total_amount': order.total_amount,
            }
        ),
        201,
    )


@customer_bp.get('/order/<int:order_id>')
def get_order_status(order_id):
    order = Order.query.get(order_id)
    if not order:
        return jsonify({'error': 'Order not found'}), 404

    return jsonify(
        {
            'id': order.id,
            'status': order.status,
            'table_number': order.table_number,
            'total_amount': order.total_amount,
            'items': [
                {
                    'name': item.item_name,
                    'quantity': item.quantity,
                    'price': item.price,
                }
                for item in order.items
            ],
        }
    )

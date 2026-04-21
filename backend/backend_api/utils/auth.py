from functools import wraps

from flask import jsonify
from flask_jwt_extended import get_jwt, get_jwt_identity


def role_required(expected_role):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            claims = get_jwt() or {}
            role = claims.get('role')
            if role != expected_role:
                return jsonify({'error': 'Unauthorized'}), 403
            return fn(*args, **kwargs)

        return wrapper

    return decorator


def get_current_restaurant_id():
    claims = get_jwt() or {}
    restaurant_id = claims.get('restaurant_id')
    if restaurant_id is not None:
        return restaurant_id
    identity = get_jwt_identity()
    try:
        return int(identity) if identity is not None else None
    except (TypeError, ValueError):
        return None


def get_current_admin_id():
    claims = get_jwt() or {}
    admin_id = claims.get('admin_id')
    if admin_id is not None:
        return admin_id
    identity = get_jwt_identity()
    try:
        return int(identity) if identity is not None else None
    except (TypeError, ValueError):
        return None

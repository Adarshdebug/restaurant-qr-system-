from functools import wraps

from flask import jsonify
from flask_jwt_extended import get_jwt_identity


def role_required(expected_role):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            identity = get_jwt_identity() or {}
            role = identity.get('role')
            if role != expected_role:
                return jsonify({'error': 'Unauthorized'}), 403
            return fn(*args, **kwargs)

        return wrapper

    return decorator


def get_current_restaurant_id():
    identity = get_jwt_identity() or {}
    return identity.get('restaurant_id')


def get_current_admin_id():
    identity = get_jwt_identity() or {}
    return identity.get('admin_id')

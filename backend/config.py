import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / '.env')


def _build_database_uri() -> str:
    raw_uri = os.getenv('DATABASE_URL')
    if not raw_uri:
        return f"sqlite:///{(BASE_DIR / 'instance' / 'restaurant_saas.db').as_posix()}"

    if raw_uri.startswith('sqlite:///') and not raw_uri.startswith('sqlite:////'):
        relative_part = raw_uri.replace('sqlite:///', '', 1)
        abs_path = (BASE_DIR / relative_part).resolve()
        return f"sqlite:///{abs_path.as_posix()}"

    return raw_uri


class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'dev-jwt-secret')
    SQLALCHEMY_DATABASE_URI = _build_database_uri()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    ADMIN_EMAIL = os.getenv('ADMIN_EMAIL', 'admin@platform.com')
    ADMIN_PASSWORD = os.getenv('ADMIN_PASSWORD', 'Admin@123')
    FRONTEND_BASE_URL = os.getenv('FRONTEND_BASE_URL', 'http://localhost:5173')
    QR_STORAGE = BASE_DIR / 'instance' / 'qr_codes'

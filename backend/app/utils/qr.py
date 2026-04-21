from pathlib import Path

import qrcode
from flask import current_app


def build_table_url(restaurant_id: int, table_number: int) -> str:
    base = current_app.config['FRONTEND_BASE_URL'].rstrip('/')
    return f"{base}/customer?restaurant_id={restaurant_id}&table={table_number}"


def generate_table_qr(restaurant_id: int, table_number: int):
    qr_root = Path(current_app.config['QR_STORAGE'])
    restaurant_dir = qr_root / f"restaurant_{restaurant_id}"
    restaurant_dir.mkdir(parents=True, exist_ok=True)

    qr_url = build_table_url(restaurant_id, table_number)
    image_path = restaurant_dir / f"table_{table_number}.png"

    qrcode.make(qr_url).save(image_path)

    return qr_url, str(image_path)

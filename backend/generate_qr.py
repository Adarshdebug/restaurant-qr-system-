import argparse
from pathlib import Path

import qrcode


def generate_qr_codes(base_url: str, restaurant_id: int, start: int, end: int, output_dir: Path):
    output_dir.mkdir(parents=True, exist_ok=True)

    for table_number in range(start, end + 1):
      url = f"{base_url.rstrip('/')}/customer?restaurant_id={restaurant_id}&table={table_number}"
      image_path = output_dir / f"table_{table_number}.png"
      qrcode.make(url).save(image_path)
      print(f"Generated {image_path} -> {url}")


def main():
    parser = argparse.ArgumentParser(description='Generate table QR codes for a restaurant')
    parser.add_argument('--base-url', default='http://localhost:5173')
    parser.add_argument('--restaurant-id', type=int, required=True)
    parser.add_argument('--start', type=int, default=1)
    parser.add_argument('--end', type=int, default=10)
    parser.add_argument('--out', default='qr_codes/manual')

    args = parser.parse_args()

    if args.restaurant_id <= 0:
        raise ValueError('restaurant-id must be positive')
    if args.start <= 0 or args.end <= 0 or args.end < args.start:
        raise ValueError('invalid table range')

    output_dir = Path(args.out) / f"restaurant_{args.restaurant_id}"
    generate_qr_codes(args.base_url, args.restaurant_id, args.start, args.end, output_dir)


if __name__ == '__main__':
    main()

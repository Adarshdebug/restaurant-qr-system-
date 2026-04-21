# Multi-Restaurant QR Ordering SaaS

Full-stack QR-based restaurant ordering system with Super Admin + Restaurant Panel + Customer QR ordering.

## Tech Stack
- Frontend: React (Vite), Tailwind CSS
- Backend: Flask, Flask Blueprints, JWT
- Database: SQLite (default via SQLAlchemy)
- API: REST API

## Folder Structure

```text
qr-smart/
+-- backend/
¦   +-- backend_api/
¦   ¦   +-- __init__.py
¦   ¦   +-- extensions.py
¦   ¦   +-- models.py
¦   ¦   +-- routes/
¦   ¦   ¦   +-- admin.py
¦   ¦   ¦   +-- restaurant.py
¦   ¦   ¦   +-- customer.py
¦   ¦   +-- utils/
¦   ¦       +-- auth.py
¦   ¦       +-- qr.py
¦   +-- instance/
¦   +-- qr_codes/
¦   +-- .env.example
¦   +-- app.py
¦   +-- config.py
¦   +-- generate_qr.py
¦   +-- init_db.py
¦   +-- requirements.txt
¦   +-- run.py
+-- frontend/
¦   +-- src/
¦   ¦   +-- api/
¦   ¦   ¦   +-- adminApi.js
¦   ¦   ¦   +-- client.js
¦   ¦   ¦   +-- customerApi.js
¦   ¦   ¦   +-- restaurantApi.js
¦   ¦   +-- components/
¦   ¦   ¦   +-- ProtectedRoute.jsx
¦   ¦   ¦   +-- StatCard.jsx
¦   ¦   +-- layouts/
¦   ¦   ¦   +-- AdminLayout.jsx
¦   ¦   ¦   +-- RestaurantLayout.jsx
¦   ¦   +-- pages/
¦   ¦   ¦   +-- AdminDashboardPage.jsx
¦   ¦   ¦   +-- AdminLoginPage.jsx
¦   ¦   ¦   +-- BillingPage.jsx
¦   ¦   ¦   +-- CustomerMenuPage.jsx
¦   ¦   ¦   +-- HomePage.jsx
¦   ¦   ¦   +-- MenuManagementPage.jsx
¦   ¦   ¦   +-- OrderManagementPage.jsx
¦   ¦   ¦   +-- RestaurantDashboardPage.jsx
¦   ¦   ¦   +-- RestaurantLoginPage.jsx
¦   ¦   +-- utils/error.js
¦   ¦   +-- App.jsx
¦   ¦   +-- index.css
¦   ¦   +-- main.jsx
¦   +-- .env.example
¦   +-- index.html
¦   +-- package.json
¦   +-- postcss.config.cjs
¦   +-- tailwind.config.js
¦   +-- vite.config.js
+-- README.md
```

## Backend Setup

```bash
cd backend
python -m venv venv
# Windows PowerShell
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
python init_db.py
python run.py
```

Backend runs at `http://127.0.0.1:5000`.

Default admin credentials from `.env`:
- email: `admin@platform.com`
- password: `Admin@123`

## Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`.

## End-to-End Flow
1. Admin logs in at `/admin/login`.
2. Admin creates restaurant (name + table count).
3. System auto-generates restaurant login credentials + table QR links.
4. Restaurant logs in at `/restaurant/login`.
5. Restaurant adds categories and menu items.
6. Customer scans QR and opens `/customer?restaurant_id=<id>&table=<n>`.
7. Customer places order.
8. Restaurant sees live orders, updates status, generates invoice, marks payment Cash/UPI.

## Database Tables
- `admins`
- `restaurants`
- `restaurant_tables`
- `menu_categories`
- `menu_items`
- `orders`
- `order_items`

## Key API Routes

### Admin
- `POST /api/admin/login`
- `GET /api/admin/restaurants`
- `POST /api/admin/restaurants`
- `PATCH /api/admin/restaurants/<id>/status`
- `GET /api/admin/restaurants/<id>/tables`

### Restaurant
- `POST /api/restaurant/login`
- `GET /api/restaurant/dashboard`
- `GET /api/restaurant/orders`
- `PATCH /api/restaurant/orders/<id>/status`
- `POST /api/restaurant/orders/<id>/bill`
- `POST /api/restaurant/orders/<id>/pay`
- `GET/POST /api/restaurant/menu/categories`
- `GET/POST /api/restaurant/menu/items`
- `PUT/DELETE /api/restaurant/menu/items/<id>`

### Customer
- `GET /api/customer/menu?restaurant_id=<id>`
- `POST /api/customer/order`
- `GET /api/customer/order/<id>`

## Optional Manual QR Generation

```bash
cd backend
python generate_qr.py --restaurant-id 1 --start 1 --end 20 --base-url http://localhost:5173
```

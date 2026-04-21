from backend_api import create_app, seed_default_admin
from backend_api.extensions import db

app = create_app()

with app.app_context():
    db.create_all()
    seed_default_admin(app)
    print('Database initialized.')

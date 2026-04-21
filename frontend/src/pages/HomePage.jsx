import { Link } from 'react-router-dom';

function HomePage() {
  return (
    <div className="page-gradient min-h-screen">
      <div className="mx-auto max-w-5xl px-4 py-16">
        <div className="rounded-3xl bg-white p-8 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">QR Restaurant SaaS</p>
          <h1 className="mt-3 text-4xl font-bold text-slate-900">Multi-Restaurant Ordering Platform</h1>
          <p className="mt-4 max-w-2xl text-slate-600">
            Super Admin creates restaurants and table QRs. Restaurants manage menu, orders, billing, and payments.
            Customers scan table QR and place orders instantly.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/admin/login" className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white">Admin Login</Link>
            <Link to="/restaurant/login" className="rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white">Restaurant Login</Link>
            <Link to="/customer?restaurant_id=1&table=1" className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700">Customer Demo</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;

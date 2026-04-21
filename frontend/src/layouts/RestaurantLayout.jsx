import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

function navClass(active) {
  return active
    ? 'rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-white'
    : 'rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100';
}

function RestaurantLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.removeItem('restaurant_token');
    localStorage.removeItem('restaurant_info');
    navigate('/restaurant/login');
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link to="/restaurant" className="text-lg font-bold text-brand-900">Restaurant Panel</Link>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/restaurant" className={navClass(location.pathname === '/restaurant')}>Dashboard</Link>
            <Link to="/restaurant/orders" className={navClass(location.pathname.startsWith('/restaurant/orders'))}>Orders</Link>
            <Link to="/restaurant/billing" className={navClass(location.pathname.startsWith('/restaurant/billing'))}>Billing</Link>
            <Link to="/restaurant/menu" className={navClass(location.pathname.startsWith('/restaurant/menu'))}>Menu</Link>
            <button onClick={logout} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white">Logout</button>
          </div>
        </div>
      </nav>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

export default RestaurantLayout;

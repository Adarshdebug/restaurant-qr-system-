import { Link, Outlet, useNavigate } from 'react-router-dom';

function AdminLayout() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/admin" className="text-lg font-bold text-brand-900">Platform Admin</Link>
          <div className="flex items-center gap-4">
            <Link to="/admin" className="text-sm font-medium text-slate-700">Dashboard</Link>
            <button onClick={logout} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white">Logout</button>
          </div>
        </div>
      </nav>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;

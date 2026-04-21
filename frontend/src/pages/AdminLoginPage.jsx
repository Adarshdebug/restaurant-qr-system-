import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminLogin } from '../api/adminApi';
import { parseApiError } from '../utils/error';

function AdminLoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await adminLogin(form);
      localStorage.setItem('admin_token', data.token);
      navigate('/admin');
    } catch (err) {
      setError(parseApiError(err, 'Login failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-gradient flex min-h-screen items-center justify-center px-4">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-soft">
        <h1 className="text-2xl font-bold text-slate-900">Admin Login</h1>
        <p className="mt-1 text-sm text-slate-500">Platform owner access</p>

        <label className="mt-5 block text-sm font-medium text-slate-700">Email</label>
        <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />

        <label className="mt-4 block text-sm font-medium text-slate-700">Password</label>
        <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />

        {error ? <p className="mt-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}

        <button disabled={loading} className="mt-5 w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
          {loading ? 'Signing in...' : 'Login'}
        </button>

        <Link to="/" className="mt-4 inline-block text-sm text-brand-600">Back Home</Link>
      </form>
    </div>
  );
}

export default AdminLoginPage;

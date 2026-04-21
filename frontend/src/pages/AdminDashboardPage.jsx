import { useEffect, useState } from 'react';
import {
  createRestaurant,
  fetchRestaurants,
  fetchRestaurantTables,
  toggleRestaurantStatus,
} from '../api/adminApi';
import { parseApiError } from '../utils/error';

function AdminDashboardPage() {
  const token = localStorage.getItem('admin_token');

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [selectedTables, setSelectedTables] = useState([]);
  const [selectedRestaurantName, setSelectedRestaurantName] = useState('');
  const [form, setForm] = useState({ name: '', table_count: 10 });

  const loadRestaurants = async () => {
    try {
      setError('');
      const data = await fetchRestaurants(token);
      setRestaurants(data);
    } catch (err) {
      setError(parseApiError(err, 'Failed to load restaurants'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurants();
  }, []);

  const onCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setCreatedCredentials(null);

    try {
      const data = await createRestaurant(token, {
        name: form.name,
        table_count: Number(form.table_count),
      });
      setSuccess('Restaurant created successfully. Share generated credentials securely.');
      setCreatedCredentials(data.credentials);
      setForm({ name: '', table_count: 10 });
      await loadRestaurants();
    } catch (err) {
      setError(parseApiError(err, 'Failed to create restaurant'));
    }
  };

  const onToggle = async (restaurant) => {
    try {
      await toggleRestaurantStatus(token, restaurant.id, !restaurant.is_active);
      await loadRestaurants();
    } catch (err) {
      setError(parseApiError(err, 'Failed to update status'));
    }
  };

  const onViewTables = async (restaurantId, restaurantName) => {
    try {
      const data = await fetchRestaurantTables(token, restaurantId);
      setSelectedTables(data.tables || []);
      setSelectedRestaurantName(restaurantName);
    } catch (err) {
      setError(parseApiError(err, 'Failed to fetch tables'));
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-xl font-bold text-slate-900">Create Restaurant</h2>
        <p className="mt-1 text-sm text-slate-600">Admin creates restaurant account and table-wise QR links.</p>

        <form onSubmit={onCreate} className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            className="rounded-lg border border-slate-300 px-3 py-2"
            placeholder="Restaurant name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            className="rounded-lg border border-slate-300 px-3 py-2"
            type="number"
            min="1"
            value={form.table_count}
            onChange={(e) => setForm({ ...form, table_count: e.target.value })}
            required
          />
          <button className="rounded-lg bg-brand-500 px-4 py-2 font-semibold text-white">Create</button>
        </form>

        {success ? <p className="mt-3 rounded-lg bg-emerald-50 p-2 text-sm text-emerald-700">{success}</p> : null}
        {error ? <p className="mt-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}

        {createdCredentials ? (
          <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm">
            <p className="font-semibold text-brand-900">Generated Credentials</p>
            <p className="mt-1">Login ID: <span className="font-mono">{createdCredentials.login_id}</span></p>
            <p>Password: <span className="font-mono">{createdCredentials.password}</span></p>
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-xl font-bold text-slate-900">All Restaurants</h2>

        {loading ? <p className="mt-3 text-sm text-slate-600">Loading...</p> : null}

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-2">Name</th>
                <th className="py-2">Login ID</th>
                <th className="py-2">Tables</th>
                <th className="py-2">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {restaurants.map((r) => (
                <tr key={r.id} className="border-b border-slate-100">
                  <td className="py-2 font-medium">{r.name}</td>
                  <td className="py-2 font-mono">{r.login_id}</td>
                  <td className="py-2">{r.table_count}</td>
                  <td className="py-2">
                    <span className={`rounded-full px-2 py-1 text-xs ${r.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {r.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-2">
                    <div className="flex gap-2">
                      <button onClick={() => onViewTables(r.id, r.name)} className="rounded-lg border border-slate-300 px-2 py-1">View QRs</button>
                      <button onClick={() => onToggle(r)} className="rounded-lg bg-slate-900 px-2 py-1 text-white">
                        {r.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selectedTables.length > 0 ? (
        <section className="rounded-2xl bg-white p-5 shadow-soft">
          <h3 className="text-lg font-bold text-slate-900">Table QRs - {selectedRestaurantName}</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {selectedTables.map((table) => {
              const imageUrl = `${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000'}/api/public/qr/${table.restaurant_id}/${table.table_number}`;
              return (
                <div key={table.id} className="rounded-xl border border-slate-200 p-3">
                  <p className="font-semibold">Table {table.table_number}</p>
                  <img className="mt-2 h-32 w-32 rounded border border-slate-200 object-contain" src={imageUrl} alt={`Table ${table.table_number} QR`} />
                  <a className="mt-2 block truncate text-xs text-brand-600" href={table.qr_url} target="_blank" rel="noreferrer">
                    {table.qr_url}
                  </a>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default AdminDashboardPage;

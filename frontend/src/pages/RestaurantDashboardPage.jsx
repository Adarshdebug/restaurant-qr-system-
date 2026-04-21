import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import { fetchDashboard } from '../api/restaurantApi';
import { parseApiError } from '../utils/error';

function RestaurantDashboardPage() {
  const token = localStorage.getItem('restaurant_token');
  const restaurant = JSON.parse(localStorage.getItem('restaurant_info') || '{}');

  const [stats, setStats] = useState({ total_orders: 0, total_revenue: 0, active_tables: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchDashboard(token);
        setStats(data);
      } catch (err) {
        setError(parseApiError(err, 'Failed to load dashboard'));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <div>
      <div className="rounded-2xl bg-white p-5 shadow-soft">
        <p className="text-sm text-slate-500">Welcome</p>
        <h1 className="text-2xl font-bold text-slate-900">{restaurant.name || 'Restaurant Dashboard'}</h1>
      </div>

      {error ? <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      {loading ? <p className="mt-4 text-sm text-slate-600">Loading dashboard...</p> : null}

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Orders" value={stats.total_orders} />
        <StatCard title="Total Revenue" value={`Rs ${stats.total_revenue}`} />
        <StatCard title="Active Tables" value={stats.active_tables} />
      </div>
    </div>
  );
}

export default RestaurantDashboardPage;

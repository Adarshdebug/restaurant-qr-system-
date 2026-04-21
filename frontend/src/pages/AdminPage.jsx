import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function AdminPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = useCallback(async () => {
    try {
      const { data } = await api.get('/orders');
      setOrders(data);
      setError('');
    } catch (err) {
      setError('Unable to fetch orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 2000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const serveOrder = async (orderId) => {
    try {
      await api.post(`/serve/${orderId}`);
      fetchOrders();
    } catch (err) {
      setError('Failed to mark order as served.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <header className="rounded-2xl bg-slate-800 p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-orange-400">Admin Panel</p>
          <h1 className="mt-1 text-2xl font-bold text-white">Live Incoming Orders</h1>
          <p className="mt-2 text-sm text-slate-300">Auto-refreshing every 2 seconds</p>
          <Link
            to="/?table=1"
            className="mt-4 inline-flex rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white"
          >
            Open Customer View
          </Link>
        </header>

        {loading && <p className="mt-6 text-sm text-slate-300">Loading orders...</p>}

        {error && (
          <div className="mt-6 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</div>
        )}

        <section className="mt-6 space-y-4">
          {!loading && orders.length === 0 && (
            <div className="rounded-xl bg-slate-800 p-4 text-sm text-slate-300">No pending orders right now.</div>
          )}

          {orders.map((order) => (
            <article key={order.id} className="rounded-2xl bg-white p-4 shadow-card">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-orange-600">Order #{order.id}</p>
                  <h2 className="text-lg font-bold text-slate-800">Table {order.table_no}</h2>
                </div>
                <button
                  onClick={() => serveOrder(order.id)}
                  className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
                >
                  Mark Served
                </button>
              </div>

              <ul className="mt-4 space-y-2">
                {order.items.map((item, index) => (
                  <li key={`${item.id || item.name}-${index}`} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                    <span className="font-medium text-slate-700">
                      {item.name} x {item.qty || 1}
                    </span>
                    <span className="text-slate-600">Rs {(item.price || 0) * (item.qty || 1)}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}

export default AdminPage;

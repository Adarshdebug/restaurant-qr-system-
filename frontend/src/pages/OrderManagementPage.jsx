import { useEffect, useState } from 'react';
import { fetchOrders, updateOrderStatus } from '../api/restaurantApi';
import { parseApiError } from '../utils/error';

const statuses = ['Pending', 'Preparing', 'Served', 'Paid'];

function OrderManagementPage() {
  const token = localStorage.getItem('restaurant_token');
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    try {
      const data = await fetchOrders(token, statusFilter);
      setOrders(data);
      setError('');
    } catch (err) {
      setError(parseApiError(err, 'Failed to load orders'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const id = setInterval(loadOrders, 2000);
    return () => clearInterval(id);
  }, [statusFilter]);

  const onStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(token, orderId, newStatus);
      await loadOrders();
    } catch (err) {
      setError(parseApiError(err, 'Failed to update status'));
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white p-5 shadow-soft">
        <h1 className="text-2xl font-bold text-slate-900">Order Management</h1>
        <p className="mt-1 text-sm text-slate-600">Live orders refresh every 2 seconds.</p>
        <select
          className="mt-4 rounded-lg border border-slate-300 px-3 py-2"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {error ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      {loading ? <p className="text-sm text-slate-600">Loading orders...</p> : null}

      {orders.map((order) => (
        <article key={order.id} className="rounded-2xl bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-brand-600">Order #{order.id}</p>
              <h3 className="text-lg font-bold text-slate-900">Table {order.table_number}</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">Rs {order.total_amount}</span>
              <select
                className="rounded-lg border border-slate-300 px-2 py-1"
                value={order.status}
                onChange={(e) => onStatusChange(order.id, e.target.value)}
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <ul className="mt-4 space-y-2">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <span>{item.item_name} x {item.quantity}</span>
                <span>Rs {item.line_total}</span>
              </li>
            ))}
          </ul>
        </article>
      ))}

      {!loading && orders.length === 0 ? (
        <div className="rounded-xl bg-white p-4 text-sm text-slate-600 shadow-soft">No orders found.</div>
      ) : null}
    </div>
  );
}

export default OrderManagementPage;

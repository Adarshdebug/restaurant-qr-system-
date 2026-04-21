import { useEffect, useState } from 'react';
import { fetchOrders, generateBill, markPayment } from '../api/restaurantApi';
import { parseApiError } from '../utils/error';

function BillingPage() {
  const token = localStorage.getItem('restaurant_token');
  const [orders, setOrders] = useState([]);
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState('');

  const loadServedOrders = async () => {
    try {
      const data = await fetchOrders(token);
      const filtered = data.filter((o) => o.status === 'Served' || o.status === 'Paid');
      setOrders(filtered);
    } catch (err) {
      setError(parseApiError(err, 'Failed to load billable orders'));
    }
  };

  useEffect(() => {
    loadServedOrders();
  }, []);

  const onGenerateInvoice = async (orderId) => {
    try {
      const data = await generateBill(token, orderId);
      setInvoice(data.invoice);
      setError('');
      await loadServedOrders();
    } catch (err) {
      setError(parseApiError(err, 'Failed to generate invoice'));
    }
  };

  const onPayment = async (orderId, paymentMethod) => {
    try {
      await markPayment(token, orderId, paymentMethod);
      await loadServedOrders();
    } catch (err) {
      setError(parseApiError(err, 'Failed to mark payment'));
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h1 className="text-2xl font-bold text-slate-900">Billing</h1>
        <p className="mt-1 text-sm text-slate-600">Generate invoice and mark cash/UPI payments.</p>

        {error ? <p className="mt-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}

        <div className="mt-4 space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border border-slate-200 p-3">
              <div className="flex items-center justify-between">
                <p className="font-semibold">Order #{order.id} - Table {order.table_number}</p>
                <span className="text-sm font-semibold text-brand-600">Rs {order.total_amount}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">Status: {order.status}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => onGenerateInvoice(order.id)} className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white">Generate Invoice</button>
                <button onClick={() => onPayment(order.id, 'Cash')} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">Cash</button>
                <button onClick={() => onPayment(order.id, 'UPI')} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">UPI</button>
              </div>
            </div>
          ))}

          {orders.length === 0 ? <p className="text-sm text-slate-600">No billable orders.</p> : null}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-xl font-bold text-slate-900">Invoice Preview</h2>
        {!invoice ? <p className="mt-3 text-sm text-slate-500">Generate an invoice to view details here.</p> : null}

        {invoice ? (
          <div className="mt-4 rounded-xl border border-slate-200 p-4 text-sm">
            <p className="font-semibold">Invoice: {invoice.invoice_no}</p>
            <p className="text-slate-600">Order #{invoice.order_id} | Table {invoice.table_number}</p>
            <div className="mt-3 space-y-2">
              {invoice.items.map((item, idx) => (
                <div key={`${item.name}-${idx}`} className="flex justify-between">
                  <span>{item.name} x {item.quantity}</span>
                  <span>Rs {item.line_total}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 border-t border-slate-200 pt-3 font-bold">Total: Rs {invoice.total}</div>
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default BillingPage;

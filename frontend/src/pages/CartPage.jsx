import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api';

function getCartKey(tableNo) {
  return `cart_table_${tableNo}`;
}

function CartPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tableNo = useMemo(() => searchParams.get('table') || '', [searchParams]);

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!tableNo) {
      setCart([]);
      return;
    }

    const raw = localStorage.getItem(getCartKey(tableNo));
    const parsed = raw ? JSON.parse(raw) : [];
    setCart(parsed);
  }, [tableNo]);

  const updateQty = (itemId, change) => {
    const updated = cart
      .map((item) =>
        item.id === itemId
          ? {
              ...item,
              qty: Math.max(0, item.qty + change),
            }
          : item
      )
      .filter((item) => item.qty > 0);

    setCart(updated);
    if (tableNo) {
      localStorage.setItem(getCartKey(tableNo), JSON.stringify(updated));
    }
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const placeOrder = async () => {
    if (!tableNo) {
      setError('Table number missing. Open this page from the table QR code.');
      return;
    }

    if (cart.length === 0) {
      setError('Cart is empty. Add items before placing order.');
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const payloadItems = cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        qty: item.qty,
      }));

      await api.post('/order', {
        table: Number(tableNo),
        items: payloadItems,
      });

      localStorage.removeItem(getCartKey(tableNo));
      setCart([]);
      setMessage('Order placed successfully. Your food is being prepared.');
    } catch (err) {
      setError('Could not place order right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <h1 className="text-2xl font-bold text-slate-800">Your Cart</h1>
          <p className="mt-1 text-sm text-slate-600">{tableNo ? `Table #${tableNo}` : 'Table not selected'}</p>

          <div className="mt-4 flex gap-3">
            <button
              onClick={() => navigate(tableNo ? `/?table=${tableNo}` : '/')}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Back to Menu
            </button>
            <Link
              to="/admin"
              className="rounded-xl border border-orange-300 bg-orange-50 px-4 py-2 text-sm font-medium text-orange-700"
            >
              Admin View
            </Link>
          </div>

          {error && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          {message && <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}

          <div className="mt-5 space-y-3">
            {cart.length === 0 && (
              <p className="text-sm text-slate-500">No items in cart.</p>
            )}

            {cart.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-800">{item.name}</p>
                    <p className="text-sm text-slate-500">Rs {item.price} each</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQty(item.id, -1)}
                      className="h-8 w-8 rounded-full bg-slate-200 text-slate-700"
                    >
                      -
                    </button>
                    <span className="min-w-6 text-center text-sm font-semibold">{item.qty}</span>
                    <button
                      onClick={() => updateQty(item.id, 1)}
                      className="h-8 w-8 rounded-full bg-slate-900 text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between text-base font-bold text-slate-800">
              <span>Total</span>
              <span>Rs {total}</span>
            </div>

            <button
              onClick={placeOrder}
              disabled={loading}
              className="mt-4 w-full rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-orange-300"
            >
              {loading ? 'Placing order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPage;

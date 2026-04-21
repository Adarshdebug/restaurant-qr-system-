import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import MenuCard from '../components/MenuCard';

function getCartKey(tableNo) {
  return `cart_table_${tableNo}`;
}

function CustomerPage() {
  const [searchParams] = useSearchParams();
  const tableNo = useMemo(() => searchParams.get('table') || '', [searchParams]);

  const [menu, setMenu] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const { data } = await api.get('/menu');
        setMenu(data);
      } catch (err) {
        setError('Unable to load menu. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  useEffect(() => {
    if (!tableNo) {
      setCartCount(0);
      return;
    }

    const raw = localStorage.getItem(getCartKey(tableNo));
    const cart = raw ? JSON.parse(raw) : [];
    const count = cart.reduce((acc, item) => acc + item.qty, 0);
    setCartCount(count);
  }, [tableNo]);

  const addToCart = (item) => {
    if (!tableNo) {
      alert('Table number is missing in URL. Please scan the table QR code again.');
      return;
    }

    const key = getCartKey(tableNo);
    const raw = localStorage.getItem(key);
    const cart = raw ? JSON.parse(raw) : [];

    const existingIndex = cart.findIndex((cartItem) => cartItem.id === item.id);
    if (existingIndex >= 0) {
      cart[existingIndex].qty += 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }

    localStorage.setItem(key, JSON.stringify(cart));
    const count = cart.reduce((acc, cartItem) => acc + cartItem.qty, 0);
    setCartCount(count);
  };

  return (
    <div className="min-h-screen gradient-bg">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        <header className="rounded-2xl bg-white p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-orange-500">QR Smart Ordering</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">Order from your table</h1>
          <p className="mt-2 text-sm text-slate-600">
            {tableNo ? `Table #${tableNo}` : 'No table selected'}
          </p>

          <Link
            to={tableNo ? `/cart?table=${tableNo}` : '/cart'}
            className="mt-4 inline-flex items-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
          >
            View Cart ({cartCount})
          </Link>
        </header>

        {loading && <p className="mt-6 text-sm text-slate-600">Loading menu...</p>}

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
        )}

        {!loading && !error && (
          <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {menu.map((item) => (
              <MenuCard key={item.id} item={item} onAdd={addToCart} />
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

export default CustomerPage;

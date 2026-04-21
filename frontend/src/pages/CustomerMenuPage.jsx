import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchCustomerMenu, placeCustomerOrder } from '../api/customerApi';
import { parseApiError } from '../utils/error';

function getCartKey(restaurantId, table) {
  return `cart_${restaurantId}_${table}`;
}

function CustomerMenuPage() {
  const [searchParams] = useSearchParams();
  const restaurantId = searchParams.get('restaurant_id');
  const tableNumber = searchParams.get('table');

  const [restaurantName, setRestaurantName] = useState('');
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const cartKey = useMemo(() => getCartKey(restaurantId, tableNumber), [restaurantId, tableNumber]);

  useEffect(() => {
    if (!restaurantId || !tableNumber) {
      setError('Invalid QR. Missing restaurant_id or table.');
      setLoading(false);
      return;
    }

    const raw = localStorage.getItem(cartKey);
    setCart(raw ? JSON.parse(raw) : []);

    const load = async () => {
      try {
        const data = await fetchCustomerMenu(Number(restaurantId));
        setRestaurantName(data.restaurant.name);
        setCategories(data.categories || []);
      } catch (err) {
        setError(parseApiError(err, 'Failed to load menu'));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [restaurantId, tableNumber]);

  const saveCart = (updatedCart) => {
    setCart(updatedCart);
    localStorage.setItem(cartKey, JSON.stringify(updatedCart));
  };

  const addItem = (item) => {
    const next = [...cart];
    const idx = next.findIndex((c) => c.menu_item_id === item.id);
    if (idx >= 0) {
      next[idx].quantity += 1;
    } else {
      next.push({ menu_item_id: item.id, name: item.name, price: item.price, quantity: 1 });
    }
    saveCart(next);
  };

  const changeQty = (menuItemId, delta) => {
    const next = cart
      .map((item) => (item.menu_item_id === menuItemId ? { ...item, quantity: item.quantity + delta } : item))
      .filter((item) => item.quantity > 0);
    saveCart(next);
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const placeOrder = async () => {
    try {
      setError('');
      setSuccess('');
      if (cart.length === 0) {
        setError('Cart is empty');
        return;
      }

      const payload = {
        restaurant_id: Number(restaurantId),
        table_number: Number(tableNumber),
        items: cart.map((item) => ({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
        })),
      };

      const response = await placeCustomerOrder(payload);
      setSuccess(`Order #${response.order_id} placed successfully.`);
      localStorage.removeItem(cartKey);
      setCart([]);
    } catch (err) {
      setError(parseApiError(err, 'Failed to place order'));
    }
  };

  return (
    <div className="page-gradient min-h-screen">
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-6 lg:grid-cols-[2fr_1fr]">
        <section className="rounded-2xl bg-white p-5 shadow-soft">
          <h1 className="text-2xl font-bold text-slate-900">{restaurantName || 'Restaurant Menu'}</h1>
          <p className="mt-1 text-sm text-slate-600">Table {tableNumber}</p>

          {loading ? <p className="mt-3 text-sm text-slate-500">Loading menu...</p> : null}
          {error ? <p className="mt-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}
          {success ? <p className="mt-3 rounded-lg bg-emerald-50 p-2 text-sm text-emerald-700">{success}</p> : null}

          <div className="mt-5 space-y-6">
            {categories.map((category) => (
              <div key={category.id}>
                <h2 className="text-lg font-bold text-brand-900">{category.name}</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {category.items.map((item) => (
                    <div key={item.id} className="rounded-xl border border-slate-200 p-3">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-xs text-slate-500">{item.description || 'Freshly prepared'}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="font-bold text-brand-600">Rs {item.price}</span>
                        <button onClick={() => addItem(item)} className="rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-semibold text-white">Add</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="h-fit rounded-2xl bg-white p-5 shadow-soft">
          <h2 className="text-xl font-bold text-slate-900">Your Cart</h2>
          <div className="mt-4 space-y-3">
            {cart.map((item) => (
              <div key={item.menu_item_id} className="rounded-lg border border-slate-200 p-3">
                <p className="font-medium">{item.name}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm text-slate-600">Rs {item.price * item.quantity}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => changeQty(item.menu_item_id, -1)} className="h-7 w-7 rounded-full bg-slate-200">-</button>
                    <span className="w-5 text-center text-sm">{item.quantity}</span>
                    <button onClick={() => changeQty(item.menu_item_id, 1)} className="h-7 w-7 rounded-full bg-slate-900 text-white">+</button>
                  </div>
                </div>
              </div>
            ))}
            {cart.length === 0 ? <p className="text-sm text-slate-500">No items in cart.</p> : null}
          </div>

          <div className="mt-5 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between font-bold">
              <span>Total</span>
              <span>Rs {total}</span>
            </div>
            <button onClick={placeOrder} className="mt-4 w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">Place Order</button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default CustomerMenuPage;

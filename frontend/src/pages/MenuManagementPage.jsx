import { useEffect, useMemo, useState } from 'react';
import {
  createCategory,
  createMenuItem,
  deleteMenuItem,
  fetchCategories,
  fetchMenuItems,
  updateMenuItem,
} from '../api/restaurantApi';
import { parseApiError } from '../utils/error';

function MenuManagementPage() {
  const token = localStorage.getItem('restaurant_token');
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [categoryName, setCategoryName] = useState('');
  const [itemForm, setItemForm] = useState({
    name: '',
    description: '',
    category_id: '',
    price: '',
    is_available: true,
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [catData, itemData] = await Promise.all([fetchCategories(token), fetchMenuItems(token)]);
      setCategories(catData);
      setItems(itemData);
    } catch (err) {
      setError(parseApiError(err, 'Failed to load menu data'));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const submitCategory = async (e) => {
    e.preventDefault();
    try {
      await createCategory(token, categoryName);
      setCategoryName('');
      await loadData();
    } catch (err) {
      setError(parseApiError(err, 'Failed to add category'));
    }
  };

  const submitItem = async (e) => {
    e.preventDefault();
    const payload = {
      ...itemForm,
      category_id: Number(itemForm.category_id),
      price: Number(itemForm.price),
    };

    try {
      if (editingId) {
        await updateMenuItem(token, editingId, payload);
      } else {
        await createMenuItem(token, payload);
      }
      setItemForm({ name: '', description: '', category_id: '', price: '', is_available: true });
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(parseApiError(err, 'Failed to save item'));
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setItemForm({
      name: item.name,
      description: item.description || '',
      category_id: item.category_id,
      price: item.price,
      is_available: item.is_available,
    });
  };

  const removeItem = async (id) => {
    try {
      await deleteMenuItem(token, id);
      await loadData();
    } catch (err) {
      setError(parseApiError(err, 'Failed to delete item'));
    }
  };

  const categoryOptions = useMemo(() => categories.map((c) => ({ value: c.id, label: c.name })), [categories]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h1 className="text-2xl font-bold text-slate-900">Menu Management</h1>
        <p className="mt-1 text-sm text-slate-600">Add categories and menu items.</p>

        {error ? <p className="mt-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}

        <form onSubmit={submitCategory} className="mt-4 flex gap-2">
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="Category name (Starter, Main Course...)" value={categoryName} onChange={(e) => setCategoryName(e.target.value)} required />
          <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Add</button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((c) => (
            <span key={c.id} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{c.name}</span>
          ))}
        </div>

        <form onSubmit={submitItem} className="mt-6 space-y-3">
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="Item name" value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} required />
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="Description" value={itemForm.description} onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} />
          <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={itemForm.category_id} onChange={(e) => setItemForm({ ...itemForm, category_id: e.target.value })} required>
            <option value="">Select category</option>
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2" type="number" min="1" step="0.01" placeholder="Price" value={itemForm.price} onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })} required />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={itemForm.is_available} onChange={(e) => setItemForm({ ...itemForm, is_available: e.target.checked })} />
            Available
          </label>
          <button className="w-full rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white">{editingId ? 'Update Item' : 'Create Item'}</button>
        </form>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-xl font-bold text-slate-900">Current Menu Items</h2>
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-slate-600">{item.category_name} | Rs {item.price}</p>
                  <p className="text-xs text-slate-500">{item.description || 'No description'}</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs ${item.is_available ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                  {item.is_available ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => startEdit(item)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">Edit</button>
                <button onClick={() => removeItem(item.id)} className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white">Delete</button>
              </div>
            </div>
          ))}
          {items.length === 0 ? <p className="text-sm text-slate-600">No menu items yet.</p> : null}
        </div>
      </section>
    </div>
  );
}

export default MenuManagementPage;

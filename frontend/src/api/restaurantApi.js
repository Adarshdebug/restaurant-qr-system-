import client from './client';

function authHeaders(token) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

export async function restaurantLogin(payload) {
  const { data } = await client.post('/api/restaurant/login', payload);
  return data;
}

export async function fetchDashboard(token) {
  const { data } = await client.get('/api/restaurant/dashboard', authHeaders(token));
  return data;
}

export async function fetchOrders(token, status = '') {
  const params = status ? { status } : {};
  const { data } = await client.get('/api/restaurant/orders', { ...authHeaders(token), params });
  return data;
}

export async function updateOrderStatus(token, orderId, status) {
  const { data } = await client.patch(`/api/restaurant/orders/${orderId}/status`, { status }, authHeaders(token));
  return data;
}

export async function generateBill(token, orderId) {
  const { data } = await client.post(`/api/restaurant/orders/${orderId}/bill`, {}, authHeaders(token));
  return data;
}

export async function markPayment(token, orderId, paymentMethod) {
  const { data } = await client.post(
    `/api/restaurant/orders/${orderId}/pay`,
    { payment_method: paymentMethod },
    authHeaders(token)
  );
  return data;
}

export async function fetchCategories(token) {
  const { data } = await client.get('/api/restaurant/menu/categories', authHeaders(token));
  return data;
}

export async function createCategory(token, name) {
  const { data } = await client.post('/api/restaurant/menu/categories', { name }, authHeaders(token));
  return data;
}

export async function fetchMenuItems(token) {
  const { data } = await client.get('/api/restaurant/menu/items', authHeaders(token));
  return data;
}

export async function createMenuItem(token, payload) {
  const { data } = await client.post('/api/restaurant/menu/items', payload, authHeaders(token));
  return data;
}

export async function updateMenuItem(token, itemId, payload) {
  const { data } = await client.put(`/api/restaurant/menu/items/${itemId}`, payload, authHeaders(token));
  return data;
}

export async function deleteMenuItem(token, itemId) {
  const { data } = await client.delete(`/api/restaurant/menu/items/${itemId}`, authHeaders(token));
  return data;
}

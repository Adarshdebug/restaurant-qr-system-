import client from './client';

export async function adminLogin(payload) {
  const { data } = await client.post('/api/admin/login', payload);
  return data;
}

export async function fetchRestaurants(token) {
  const { data } = await client.get('/api/admin/restaurants', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

export async function createRestaurant(token, payload) {
  const { data } = await client.post('/api/admin/restaurants', payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

export async function toggleRestaurantStatus(token, restaurantId, isActive) {
  const { data } = await client.patch(
    `/api/admin/restaurants/${restaurantId}/status`,
    { is_active: isActive },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data;
}

export async function fetchRestaurantTables(token, restaurantId) {
  const { data } = await client.get(`/api/admin/restaurants/${restaurantId}/tables`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

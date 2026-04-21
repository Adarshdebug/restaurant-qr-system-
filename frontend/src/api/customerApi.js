import client from './client';

export async function fetchCustomerMenu(restaurantId) {
  const { data } = await client.get('/api/customer/menu', { params: { restaurant_id: restaurantId } });
  return data;
}

export async function placeCustomerOrder(payload) {
  const { data } = await client.post('/api/customer/order', payload);
  return data;
}

export async function fetchOrderStatus(orderId) {
  const { data } = await client.get(`/api/customer/order/${orderId}`);
  return data;
}

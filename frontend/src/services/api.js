const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (res.status === 204) return null;
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

// Categories
export const getCategories = () => request('/api/admin/categories');
export const createCategory = (data) => request('/api/admin/categories', { method: 'POST', body: JSON.stringify(data) });

// Products
export const getAdminProducts = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/api/admin/products?${qs}`);
};
export const getAdminProduct = (id) => request(`/api/admin/products/${id}`);
export const createProduct = (data) => request('/api/admin/products', { method: 'POST', body: JSON.stringify(data) });
export const updateProduct = (id, data) => request(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteProduct = (id) => request(`/api/admin/products/${id}`, { method: 'DELETE' });
export const updateProductStatus = (id, status) => request(`/api/admin/products/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });

// Inventory
export const getInventory = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/api/admin/inventory?${qs}`);
};
export const updateInventory = (productId, data) => request(`/api/admin/inventory/${productId}`, { method: 'PATCH', body: JSON.stringify(data) });
export const getInventoryAlerts = () => request('/api/admin/inventory/alerts');

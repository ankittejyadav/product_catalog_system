const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

async function request(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const getCategories = () => request('/api/categories');

export const getProducts = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/api/products?${qs}`);
};

export const searchProducts = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/api/products/search?${qs}`);
};

export const getSearchSuggestions = (q) => request(`/api/products/search/suggestions?q=${encodeURIComponent(q)}`);

export const getProductDetail = (id) => request(`/api/products/${id}`);

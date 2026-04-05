const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function getSessionToken() {
  let token = localStorage.getItem('session_token');
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem('session_token', token);
  }
  return token;
}

async function request(path, options = {}) {
  const token = getSessionToken();
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      'X-Session-Token': token,
      ...options.headers,
    },
    ...options,
  });
  const responseToken = res.headers.get('X-Session-Token');
  if (responseToken) localStorage.setItem('session_token', responseToken);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const getCart = () => request('/api/cart');
export const addToCart = (productId, quantity = 1) => request('/api/cart/items', { method: 'POST', body: JSON.stringify({ productId, quantity }) });
export const updateCartItem = (itemId, quantity) => request(`/api/cart/items/${itemId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) });
export const removeCartItem = (itemId) => request(`/api/cart/items/${itemId}`, { method: 'DELETE' });

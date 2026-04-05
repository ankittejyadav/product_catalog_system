const express = require('express');
const crypto = require('crypto');
const db = require('../database');

const router = express.Router();

function getOrCreateCart(sessionToken) {
  let cart = db.prepare('SELECT id, session_token, created_at, updated_at FROM carts WHERE session_token = ?').get(sessionToken);
  if (!cart) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare('INSERT INTO carts (id, session_token, created_at, updated_at) VALUES (?, ?, ?, ?)').run(id, sessionToken, now, now);
    cart = { id, session_token: sessionToken, created_at: now, updated_at: now };
  }
  return cart;
}

function getSessionToken(req, res) {
  let token = req.headers['x-session-token'] || req.cookies?.session_token;
  if (!token) {
    token = crypto.randomUUID();
  }
  res.setHeader('X-Session-Token', token);
  return token;
}

function buildCartResponse(cartId) {
  const items = db.prepare('SELECT id, product_id as productId, product_name as productName, product_price as productPrice, product_image as productImage, quantity FROM cart_items WHERE cart_id = ?').all(cartId);

  const enrichedItems = items.map((item) => {
    const product = db.prepare('SELECT p.status, COALESCE(i.quantity, 0) as stock FROM products p LEFT JOIN inventory i ON p.id = i.product_id WHERE p.id = ?').get(item.productId);

    let stale = false;
    let staleReason = null;
    if (!product) {
      stale = true;
      staleReason = 'Product no longer available';
    } else if (product.status !== 'ACTIVE') {
      stale = true;
      staleReason = 'Product has been deactivated';
    } else if (product.stock === 0) {
      stale = true;
      staleReason = 'Product is out of stock';
    }

    return {
      ...item,
      lineTotal: Math.round(item.productPrice * item.quantity * 100) / 100,
      stale,
      ...(stale ? { staleReason } : {}),
    };
  });

  return {
    id: cartId,
    items: enrichedItems,
    totalAmount: Math.round(enrichedItems.reduce((sum, i) => sum + i.lineTotal, 0) * 100) / 100,
    itemCount: enrichedItems.reduce((sum, i) => sum + i.quantity, 0),
  };
}

// Simple cookie parser middleware
router.use((req, res, next) => {
  req.cookies = {};
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    cookieHeader.split(';').forEach((c) => {
      const [key, val] = c.trim().split('=');
      if (key && val) req.cookies[key] = val;
    });
  }
  next();
});

// GET /api/cart
router.get('/', (req, res) => {
  const token = getSessionToken(req, res);
  const cart = db.prepare('SELECT id FROM carts WHERE session_token = ?').get(token);
  if (!cart) {
    return res.json({ id: null, items: [], totalAmount: 0, itemCount: 0 });
  }
  res.json(buildCartResponse(cart.id));
});

// POST /api/cart/items
router.post('/items', (req, res) => {
  const token = getSessionToken(req, res);
  const { productId, quantity = 1 } = req.body;

  if (!productId) return res.status(400).json({ error: 'productId is required' });

  const product = db.prepare(`
    SELECT p.id, p.name, p.price, p.status,
           COALESCE(i.quantity, 0) as stock,
           (SELECT url FROM images WHERE product_id = p.id ORDER BY sort_order LIMIT 1) as image
    FROM products p
    LEFT JOIN inventory i ON p.id = i.product_id
    WHERE p.id = ?
  `).get(productId);

  if (!product) return res.status(404).json({ error: 'Product not found' });
  if (product.status !== 'ACTIVE') return res.status(400).json({ error: 'Product is not available' });
  if (product.stock < quantity) return res.status(400).json({ error: `Insufficient stock. Available: ${product.stock}` });

  const cart = getOrCreateCart(token);

  const existingItem = db.prepare('SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?').get(cart.id, productId);

  if (existingItem) {
    const newQty = existingItem.quantity + quantity;
    if (newQty > product.stock) return res.status(400).json({ error: `Insufficient stock. Available: ${product.stock}, in cart: ${existingItem.quantity}` });
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(newQty, existingItem.id);
  } else {
    const itemId = crypto.randomUUID();
    db.prepare('INSERT INTO cart_items (id, cart_id, product_id, product_name, product_price, product_image, quantity) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(itemId, cart.id, productId, product.name, product.price, product.image || '', quantity);
  }

  db.prepare('UPDATE carts SET updated_at = ? WHERE id = ?').run(new Date().toISOString(), cart.id);
  res.json(buildCartResponse(cart.id));
});

// PATCH /api/cart/items/:itemId
router.patch('/items/:itemId', (req, res) => {
  const token = getSessionToken(req, res);
  const { itemId } = req.params;
  const { quantity } = req.body;

  if (quantity === undefined || quantity < 1 || !Number.isInteger(quantity)) {
    return res.status(400).json({ error: 'Quantity must be an integer >= 1' });
  }

  const cart = db.prepare('SELECT id FROM carts WHERE session_token = ?').get(token);
  if (!cart) return res.status(404).json({ error: 'Cart not found' });

  const item = db.prepare('SELECT id, product_id FROM cart_items WHERE id = ? AND cart_id = ?').get(itemId, cart.id);
  if (!item) return res.status(404).json({ error: 'Cart item not found' });

  const stock = db.prepare('SELECT COALESCE(i.quantity, 0) as stock FROM inventory i WHERE i.product_id = ?').get(item.product_id);
  if (stock && quantity > stock.stock) {
    return res.status(400).json({ error: `Insufficient stock. Available: ${stock.stock}` });
  }

  db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, itemId);
  db.prepare('UPDATE carts SET updated_at = ? WHERE id = ?').run(new Date().toISOString(), cart.id);

  res.json(buildCartResponse(cart.id));
});

// DELETE /api/cart/items/:itemId
router.delete('/items/:itemId', (req, res) => {
  const token = getSessionToken(req, res);
  const { itemId } = req.params;

  const cart = db.prepare('SELECT id FROM carts WHERE session_token = ?').get(token);
  if (!cart) return res.status(404).json({ error: 'Cart not found' });

  const item = db.prepare('SELECT id FROM cart_items WHERE id = ? AND cart_id = ?').get(itemId, cart.id);
  if (!item) return res.status(404).json({ error: 'Cart item not found' });

  db.prepare('DELETE FROM cart_items WHERE id = ?').run(itemId);
  db.prepare('UPDATE carts SET updated_at = ? WHERE id = ?').run(new Date().toISOString(), cart.id);

  res.json(buildCartResponse(cart.id));
});

module.exports = router;

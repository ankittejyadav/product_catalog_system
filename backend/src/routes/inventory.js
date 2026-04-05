const express = require('express');
const db = require('../database');

const router = express.Router();

// GET /api/admin/inventory
router.get('/', (req, res) => {
  const { status, sort = 'name', page = 1, pageSize = 20 } = req.query;
  const pageNum = Math.max(1, parseInt(page));
  const size = Math.min(100, Math.max(1, parseInt(pageSize) || 20));
  const offset = (pageNum - 1) * size;

  let having = '';
  const params = [];

  if (status) {
    const s = status.toUpperCase();
    if (s === 'OUT_OF_STOCK') {
      having = 'HAVING i.quantity = 0';
    } else if (s === 'LOW_STOCK') {
      having = 'HAVING i.quantity > 0 AND i.quantity <= i.low_stock_threshold';
    } else if (s === 'IN_STOCK') {
      having = 'HAVING i.quantity > i.low_stock_threshold';
    }
  }

  const sortMap = {
    name: 'p.name ASC',
    quantity: 'i.quantity ASC',
  };
  const orderBy = sortMap[sort] || sortMap.name;

  const baseQuery = `
    FROM products p
    JOIN inventory i ON p.id = i.product_id
    ${having ? 'WHERE 1=1 GROUP BY p.id ' + having : ''}
  `;

  // For count, we need a different approach when using HAVING
  let totalItems;
  if (having) {
    const rows = db.prepare(`
      SELECT p.id
      FROM products p
      JOIN inventory i ON p.id = i.product_id
      GROUP BY p.id
      ${having}
    `).all();
    totalItems = rows.length;
  } else {
    totalItems = db.prepare('SELECT COUNT(*) as total FROM products p JOIN inventory i ON p.id = i.product_id').get().total;
  }

  let query;
  if (having) {
    query = `
      SELECT p.id as productId, p.name as productName,
             i.quantity, i.low_stock_threshold as lowStockThreshold,
             CASE
               WHEN i.quantity = 0 THEN 'OUT_OF_STOCK'
               WHEN i.quantity <= i.low_stock_threshold THEN 'LOW_STOCK'
               ELSE 'IN_STOCK'
             END as stockStatus
      FROM products p
      JOIN inventory i ON p.id = i.product_id
      GROUP BY p.id
      ${having}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `;
  } else {
    query = `
      SELECT p.id as productId, p.name as productName,
             i.quantity, i.low_stock_threshold as lowStockThreshold,
             CASE
               WHEN i.quantity = 0 THEN 'OUT_OF_STOCK'
               WHEN i.quantity <= i.low_stock_threshold THEN 'LOW_STOCK'
               ELSE 'IN_STOCK'
             END as stockStatus
      FROM products p
      JOIN inventory i ON p.id = i.product_id
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `;
  }

  const items = db.prepare(query).all(size, offset);

  res.json({
    items,
    pagination: {
      page: pageNum,
      pageSize: size,
      totalItems,
      totalPages: Math.ceil(totalItems / size),
    },
  });
});

// PATCH /api/admin/inventory/:productId
router.patch('/:productId', (req, res) => {
  const { productId } = req.params;
  const { quantity, lowStockThreshold } = req.body;

  if (quantity === undefined || quantity === null) {
    return res.status(400).json({ error: 'Quantity is required' });
  }
  if (quantity < 0 || !Number.isInteger(quantity)) {
    return res.status(400).json({ error: 'Quantity must be a non-negative integer' });
  }

  const existing = db.prepare('SELECT product_id FROM inventory WHERE product_id = ?').get(productId);
  if (!existing) return res.status(404).json({ error: 'Product inventory not found' });

  const now = new Date().toISOString();

  if (lowStockThreshold !== undefined) {
    db.prepare('UPDATE inventory SET quantity = ?, low_stock_threshold = ?, updated_at = ? WHERE product_id = ?')
      .run(quantity, lowStockThreshold, now, productId);
  } else {
    db.prepare('UPDATE inventory SET quantity = ?, updated_at = ? WHERE product_id = ?')
      .run(quantity, now, productId);
  }

  const record = db.prepare(`
    SELECT i.product_id as productId, p.name as productName,
           i.quantity, i.low_stock_threshold as lowStockThreshold,
           CASE
             WHEN i.quantity = 0 THEN 'OUT_OF_STOCK'
             WHEN i.quantity <= i.low_stock_threshold THEN 'LOW_STOCK'
             ELSE 'IN_STOCK'
           END as stockStatus,
           i.updated_at as updatedAt
    FROM inventory i
    JOIN products p ON p.id = i.product_id
    WHERE i.product_id = ?
  `).get(productId);

  res.json(record);
});

// GET /api/admin/inventory/alerts
router.get('/alerts', (req, res) => {
  const alerts = db.prepare(`
    SELECT i.product_id as productId, p.name as productName,
           i.quantity, i.low_stock_threshold as lowStockThreshold,
           CASE
             WHEN i.quantity = 0 THEN 'OUT_OF_STOCK'
             ELSE 'LOW_STOCK'
           END as alertType,
           i.updated_at as createdAt
    FROM inventory i
    JOIN products p ON p.id = i.product_id
    WHERE i.quantity <= i.low_stock_threshold
    ORDER BY i.quantity ASC
  `).all();

  res.json(alerts);
});

module.exports = router;

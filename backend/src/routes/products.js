const express = require('express');
const crypto = require('crypto');
const db = require('../database');

const router = express.Router();

// GET /api/admin/products
router.get('/', (req, res) => {
  const { category, status, sort = 'created', page = 1, pageSize = 20 } = req.query;
  const pageNum = Math.max(1, parseInt(page));
  const size = Math.min(100, Math.max(1, parseInt(pageSize) || 20));
  const offset = (pageNum - 1) * size;

  let where = 'WHERE 1=1';
  const params = [];

  if (category) {
    where += ' AND p.category_id = ?';
    params.push(category);
  }
  if (status) {
    where += ' AND p.status = ?';
    params.push(status.toUpperCase());
  }

  const sortMap = {
    name: 'p.name ASC',
    price: 'p.price ASC',
    created: 'p.created_at DESC',
  };
  const orderBy = sortMap[sort] || sortMap.created;

  const countRow = db.prepare(`SELECT COUNT(*) as total FROM products p ${where}`).get(...params);
  const totalItems = countRow.total;

  const products = db.prepare(`
    SELECT p.id, p.name, c.name as category, p.price,
           COALESCE(i.quantity, 0) as stockQuantity, p.status
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN inventory i ON p.product_id = i.product_id
    ${where}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `.replace('p.product_id = i.product_id', 'p.id = i.product_id')).all(...params, size, offset);

  res.json({
    products,
    pagination: {
      page: pageNum,
      pageSize: size,
      totalItems,
      totalPages: Math.ceil(totalItems / size),
    },
  });
});

// POST /api/admin/products
router.post('/', (req, res) => {
  const { name, description, price, categoryId, images = [], initialStock = 0 } = req.body;

  if (!name || !name.trim()) return res.status(400).json({ error: 'Product name is required' });
  if (!description || !description.trim()) return res.status(400).json({ error: 'Product description is required' });
  if (!price || price <= 0) return res.status(400).json({ error: 'Price must be greater than 0' });
  if (!categoryId) return res.status(400).json({ error: 'Category is required' });

  const cat = db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId);
  if (!cat) return res.status(400).json({ error: 'Category does not exist' });

  const productId = crypto.randomUUID();
  const now = new Date().toISOString();

  const insertProduct = db.prepare(`
    INSERT INTO products (id, name, description, price, category_id, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
  `);

  const insertImage = db.prepare(`
    INSERT INTO images (id, product_id, url, alt_text, sort_order) VALUES (?, ?, ?, ?, ?)
  `);

  const insertInventory = db.prepare(`
    INSERT INTO inventory (product_id, quantity, low_stock_threshold, updated_at) VALUES (?, ?, 10, ?)
  `);

  const transaction = db.transaction(() => {
    insertProduct.run(productId, name.trim(), description.trim(), price, categoryId, now, now);
    images.forEach((img, idx) => {
      insertImage.run(crypto.randomUUID(), productId, img.url, img.altText || '', idx);
    });
    insertInventory.run(productId, Math.max(0, parseInt(initialStock) || 0), now);
  });

  transaction();

  const product = getProductById(productId);
  res.status(201).json(product);
});

// GET /api/admin/products/:id
router.get('/:id', (req, res) => {
  const product = getProductById(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// PUT /api/admin/products/:id
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, description, price, categoryId, images = [] } = req.body;

  const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });

  if (!name || !name.trim()) return res.status(400).json({ error: 'Product name is required' });
  if (!description || !description.trim()) return res.status(400).json({ error: 'Product description is required' });
  if (!price || price <= 0) return res.status(400).json({ error: 'Price must be greater than 0' });
  if (!categoryId) return res.status(400).json({ error: 'Category is required' });

  const cat = db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId);
  if (!cat) return res.status(400).json({ error: 'Category does not exist' });

  const now = new Date().toISOString();

  const transaction = db.transaction(() => {
    db.prepare(`
      UPDATE products SET name = ?, description = ?, price = ?, category_id = ?, updated_at = ? WHERE id = ?
    `).run(name.trim(), description.trim(), price, categoryId, now, id);

    db.prepare('DELETE FROM images WHERE product_id = ?').run(id);
    const insertImage = db.prepare('INSERT INTO images (id, product_id, url, alt_text, sort_order) VALUES (?, ?, ?, ?, ?)');
    images.forEach((img, idx) => {
      insertImage.run(img.id || crypto.randomUUID(), id, img.url, img.altText || '', img.sortOrder ?? idx);
    });
  });

  transaction();

  const product = getProductById(id);
  res.json(product);
});

// DELETE /api/admin/products/:id
router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });

  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

// PATCH /api/admin/products/:id/status
router.patch('/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || !['ACTIVE', 'INACTIVE'].includes(status.toUpperCase())) {
    return res.status(400).json({ error: 'Status must be ACTIVE or INACTIVE' });
  }

  const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });

  const now = new Date().toISOString();
  db.prepare('UPDATE products SET status = ?, updated_at = ? WHERE id = ?').run(status.toUpperCase(), now, id);

  const product = getProductById(id);
  res.json(product);
});

function getProductById(id) {
  const product = db.prepare(`
    SELECT p.*, c.name as categoryName, c.id as categoryId,
           i.quantity as stockQuantity, i.low_stock_threshold as lowStockThreshold
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN inventory i ON p.id = i.product_id
    WHERE p.id = ?
  `).get(id);

  if (!product) return null;

  const images = db.prepare('SELECT id, url, alt_text as altText, sort_order as sortOrder FROM images WHERE product_id = ? ORDER BY sort_order').all(id);

  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    category: { id: product.categoryId, name: product.categoryName },
    images,
    status: product.status,
    stockQuantity: product.stockQuantity || 0,
    lowStockThreshold: product.lowStockThreshold || 10,
    createdAt: product.created_at,
    updatedAt: product.updated_at,
  };
}

module.exports = router;

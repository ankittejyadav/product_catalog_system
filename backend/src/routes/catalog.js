const express = require('express');
const db = require('../database');

const router = express.Router();

// GET /api/categories — list all categories
router.get('/categories', (req, res) => {
  const categories = db.prepare('SELECT id, name, description FROM categories ORDER BY name').all();
  res.json(categories);
});

// GET /api/products — list active products with filtering, sorting, pagination
router.get('/products', (req, res) => {
  const { category, minPrice, maxPrice, sort = 'newest', page = 1, pageSize = 12 } = req.query;
  const pageNum = Math.max(1, parseInt(page));
  const size = Math.min(100, Math.max(1, parseInt(pageSize) || 12));
  const offset = (pageNum - 1) * size;

  let where = "WHERE p.status = 'ACTIVE'";
  const params = [];

  if (category) {
    where += ' AND p.category_id = ?';
    params.push(category);
  }
  if (minPrice) {
    where += ' AND p.price >= ?';
    params.push(parseFloat(minPrice));
  }
  if (maxPrice) {
    where += ' AND p.price <= ?';
    params.push(parseFloat(maxPrice));
  }

  const sortMap = {
    price_asc: 'p.price ASC',
    price_desc: 'p.price DESC',
    name_asc: 'p.name ASC',
    newest: 'p.created_at DESC',
  };
  const orderBy = sortMap[sort] || sortMap.newest;

  const totalItems = db.prepare(`SELECT COUNT(*) as total FROM products p ${where}`).get(...params).total;

  const products = db.prepare(`
    SELECT p.id, p.name, p.price,
           (SELECT url FROM images WHERE product_id = p.id ORDER BY sort_order LIMIT 1) as thumbnailImage,
           CASE
             WHEN COALESCE(i.quantity, 0) = 0 THEN 'OUT_OF_STOCK'
             WHEN COALESCE(i.quantity, 0) <= i.low_stock_threshold THEN 'LOW_STOCK'
             ELSE 'IN_STOCK'
           END as stockStatus
    FROM products p
    LEFT JOIN inventory i ON p.id = i.product_id
    ${where}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `).all(...params, size, offset);

  res.json({
    products,
    pagination: { page: pageNum, pageSize: size, totalItems, totalPages: Math.ceil(totalItems / size) },
  });
});

// GET /api/products/search/suggestions — autocomplete (must be before :id route)
router.get('/products/search/suggestions', (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return res.json([]);

  const suggestions = db.prepare(`
    SELECT id, name FROM products
    WHERE status = 'ACTIVE' AND name LIKE ?
    ORDER BY name LIMIT 10
  `).all(`%${q}%`);

  res.json(suggestions);
});

// GET /api/products/search — search by keyword
router.get('/products/search', (req, res) => {
  const { q, category, page = 1, pageSize = 12 } = req.query;
  if (!q || !q.trim()) return res.json({ products: [], pagination: { page: 1, pageSize: 12, totalItems: 0, totalPages: 0 } });

  const pageNum = Math.max(1, parseInt(page));
  const size = Math.min(100, Math.max(1, parseInt(pageSize) || 12));
  const offset = (pageNum - 1) * size;

  let where = "WHERE p.status = 'ACTIVE' AND (p.name LIKE ? OR p.description LIKE ?)";
  const searchTerm = `%${q.trim()}%`;
  const params = [searchTerm, searchTerm];

  if (category) {
    where += ' AND p.category_id = ?';
    params.push(category);
  }

  const totalItems = db.prepare(`SELECT COUNT(*) as total FROM products p ${where}`).get(...params).total;

  const products = db.prepare(`
    SELECT p.id, p.name, p.price,
           (SELECT url FROM images WHERE product_id = p.id ORDER BY sort_order LIMIT 1) as thumbnailImage,
           CASE
             WHEN COALESCE(i.quantity, 0) = 0 THEN 'OUT_OF_STOCK'
             WHEN COALESCE(i.quantity, 0) <= i.low_stock_threshold THEN 'LOW_STOCK'
             ELSE 'IN_STOCK'
           END as stockStatus
    FROM products p
    LEFT JOIN inventory i ON p.id = i.product_id
    ${where}
    ORDER BY p.name ASC
    LIMIT ? OFFSET ?
  `).all(...params, size, offset);

  res.json({
    products,
    pagination: { page: pageNum, pageSize: size, totalItems, totalPages: Math.ceil(totalItems / size) },
  });
});

// GET /api/products/:id — product detail
router.get('/products/:id', (req, res) => {
  const product = db.prepare(`
    SELECT p.id, p.name, p.description, p.price, p.status,
           c.id as categoryId, c.name as categoryName,
           COALESCE(i.quantity, 0) as stockQuantity,
           CASE
             WHEN COALESCE(i.quantity, 0) = 0 THEN 'OUT_OF_STOCK'
             WHEN COALESCE(i.quantity, 0) <= i.low_stock_threshold THEN 'LOW_STOCK'
             ELSE 'IN_STOCK'
           END as stockStatus
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN inventory i ON p.id = i.product_id
    WHERE p.id = ? AND p.status = 'ACTIVE'
  `).get(req.params.id);

  if (!product) return res.status(404).json({ error: 'Product not found' });

  const images = db.prepare('SELECT id, url, alt_text as altText, sort_order as sortOrder FROM images WHERE product_id = ? ORDER BY sort_order').all(req.params.id);

  res.json({
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    category: { id: product.categoryId, name: product.categoryName },
    images,
    stockStatus: product.stockStatus,
    stockQuantity: product.stockQuantity,
  });
});

module.exports = router;

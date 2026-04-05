const express = require('express');
const crypto = require('crypto');
const db = require('../database');

const router = express.Router();

// GET /api/admin/categories
router.get('/', (req, res) => {
  const categories = db.prepare('SELECT id, name, description FROM categories ORDER BY name').all();
  res.json(categories);
});

// POST /api/admin/categories
router.post('/', (req, res) => {
  const { name, description = '' } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Category name is required' });
  }

  const existing = db.prepare('SELECT id FROM categories WHERE name = ?').get(name.trim());
  if (existing) {
    return res.status(409).json({ error: 'Category with this name already exists' });
  }

  const id = crypto.randomUUID();
  db.prepare('INSERT INTO categories (id, name, description) VALUES (?, ?, ?)').run(id, name.trim(), description);

  res.status(201).json({ id, name: name.trim(), description });
});

module.exports = router;

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Admin routes
const categoriesRouter = require('./routes/categories');
const productsRouter = require('./routes/products');
const inventoryRouter = require('./routes/inventory');

app.use('/api/admin/categories', categoriesRouter);
app.use('/api/admin/products', productsRouter);
app.use('/api/admin/inventory', inventoryRouter);

// Customer catalog routes
const catalogRouter = require('./routes/catalog');
app.use('/api', catalogRouter);

// Cart routes
const cartRouter = require('./routes/cart');
app.use('/api/cart', cartRouter);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;

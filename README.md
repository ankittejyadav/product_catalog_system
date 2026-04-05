# Product Catalog System

A full-stack product catalog application where customers can browse products, search, view details, and add items to cart. Admins can manage products and inventory.

## Architecture

- **Backend:** Node.js / Express / SQLite (via better-sqlite3)
- **Frontend:** React (Create React App)
- **Session:** Token-based (no authentication, anonymous cart)

## Project Structure

```
├── aidlc-docs/              # Project documentation
│   ├── plans/               # Implementation & deployment plans
│   ├── story-artifacts/     # User stories & units
│   ├── design-artifacts/    # Domain model & architecture
│   ├── requirements/        # Requirements docs
│   └── prompts.md           # Prompt log
├── backend/                 # Node.js API server
│   └── src/
│       ├── server.js        # Express app entry point
│       ├── database.js      # SQLite schema & connection
│       └── routes/
│           ├── catalog.js   # Customer: browse, search, details
│           ├── cart.js      # Customer: shopping cart
│           ├── products.js  # Admin: product CRUD
│           ├── categories.js# Admin: category management
│           └── inventory.js # Admin: inventory management
└── frontend/                # React application
    └── src/
        ├── components/
        │   ├── catalog/     # Customer UI (grid, detail, cart)
        │   └── admin/       # Admin UI (products, inventory, alerts)
        └── services/        # API clients
```

## Running Locally

### Backend

```bash
cd backend
npm install
node src/server.js
```

Server starts on `http://localhost:5000`.

### Frontend

```bash
cd frontend
npm install
npm start
```

App opens on `http://localhost:3000`. Use the "Switch to Admin/Catalog" button (bottom-right) to toggle views.

## API Endpoints

### Customer APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List all categories |
| GET | `/api/products` | List products (filter, sort, paginate) |
| GET | `/api/products/search` | Search by keyword |
| GET | `/api/products/search/suggestions` | Autocomplete suggestions |
| GET | `/api/products/:id` | Product detail |
| GET | `/api/cart` | View cart |
| POST | `/api/cart/items` | Add to cart |
| PATCH | `/api/cart/items/:id` | Update quantity |
| DELETE | `/api/cart/items/:id` | Remove from cart |

### Admin APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/categories` | List categories |
| POST | `/api/admin/categories` | Create category |
| GET | `/api/admin/products` | List all products |
| POST | `/api/admin/products` | Create product |
| GET | `/api/admin/products/:id` | Get product |
| PUT | `/api/admin/products/:id` | Update product |
| DELETE | `/api/admin/products/:id` | Delete product |
| PATCH | `/api/admin/products/:id/status` | Activate/deactivate |
| GET | `/api/admin/inventory` | Inventory overview |
| PATCH | `/api/admin/inventory/:id` | Update stock |
| GET | `/api/admin/inventory/alerts` | Low-stock alerts |

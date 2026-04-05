# Domain Model — Product Catalog System

**Date:** 2026-04-05
**Version:** 1.0

---

## Table of Contents

1. [Domain Entities](#1-domain-entities)
2. [Entity Relationships](#2-entity-relationships)
3. [Business Components](#3-business-components)
4. [API Contracts](#4-api-contracts)
5. [Component Interactions](#5-component-interactions)
6. [User Story Traceability](#6-user-story-traceability)

---

## 1. Domain Entities

### 1.1 Product

The central entity representing a sellable item in the catalog.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | UUID | Unique identifier |
| name | String | Product display name (required) |
| description | Text | Detailed product description (required) |
| price | Decimal | Product price, must be > 0 (required) |
| categoryId | UUID | Reference to the product's category (required) |
| images | List\<Image\> | One or more product images |
| status | Enum | `ACTIVE`, `INACTIVE` (default: `ACTIVE`) |
| createdAt | Timestamp | When the product was created |
| updatedAt | Timestamp | When the product was last modified |

### 1.2 Category

Groups products into browsable classifications.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | UUID | Unique identifier |
| name | String | Category display name (required, unique) |
| description | String | Optional category description |

### 1.3 Image

Represents a product image. Owned by a Product.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | UUID | Unique identifier |
| productId | UUID | Owning product reference |
| url | String | Image file URL/path |
| altText | String | Accessibility text |
| sortOrder | Integer | Display ordering (0-based) |

### 1.4 Inventory

Tracks stock levels for a product. One-to-one with Product.

| Attribute | Type | Description |
|-----------|------|-------------|
| productId | UUID | Reference to the product (primary key) |
| quantity | Integer | Current stock count, must be >= 0 |
| lowStockThreshold | Integer | Alert threshold (default: 10) |
| updatedAt | Timestamp | When stock was last updated |

**Derived attributes:**
- `stockStatus`: Computed from quantity — `IN_STOCK` (quantity > lowStockThreshold), `LOW_STOCK` (0 < quantity <= lowStockThreshold), `OUT_OF_STOCK` (quantity = 0)

### 1.5 Cart

A session-based shopping cart. No authentication required.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | UUID | Unique cart identifier (tied to session) |
| items | List\<CartItem\> | Items in the cart |
| createdAt | Timestamp | When the cart was created |
| updatedAt | Timestamp | When the cart was last modified |

**Derived attributes:**
- `totalAmount`: Sum of all cart item line totals
- `itemCount`: Sum of all cart item quantities

### 1.6 CartItem

A single line item within a cart.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | UUID | Unique identifier |
| cartId | UUID | Owning cart reference |
| productId | UUID | Referenced product |
| productName | String | Snapshot of product name at time of add |
| productPrice | Decimal | Snapshot of product price at time of add |
| productImage | String | Snapshot of product thumbnail URL |
| quantity | Integer | Quantity in cart, must be >= 1 |

**Derived attributes:**
- `lineTotal`: productPrice × quantity

---

## 2. Entity Relationships

### 2.1 Relationship Summary

| Relationship | Type | Description |
|-------------|------|-------------|
| Category → Product | One-to-Many | A category contains many products; a product belongs to one category |
| Product → Image | One-to-Many | A product has one or more images |
| Product → Inventory | One-to-One | Each product has exactly one inventory record |
| Cart → CartItem | One-to-Many | A cart contains zero or more cart items |
| CartItem → Product | Many-to-One | A cart item references one product (loose reference via productId) |

### 2.2 Entity Relationship Diagram

```
┌──────────────┐
│   Category   │
│──────────────│
│ id           │
│ name         │
│ description  │
└──────┬───────┘
       │ 1
       │
       │ *
┌──────┴───────┐       1    1 ┌──────────────┐
│   Product    │──────────────│  Inventory   │
│──────────────│              │──────────────│
│ id           │              │ productId    │
│ name         │              │ quantity     │
│ description  │              │ lowStock     │
│ price        │              │   Threshold  │
│ categoryId   │              │ updatedAt    │
│ status       │              └──────────────┘
│ createdAt    │
│ updatedAt    │
└──────┬───────┘
       │ 1
       │
       │ *
┌──────┴───────┐
│    Image     │
│──────────────│
│ id           │
│ productId    │
│ url          │
│ altText      │
│ sortOrder    │
└──────────────┘


┌──────────────┐
│     Cart     │
│──────────────│
│ id           │
│ createdAt    │        * ┌──────────────┐
│ updatedAt    │──────────│   CartItem   │
└──────────────┘          │──────────────│
                          │ id           │
                          │ cartId       │
                          │ productId ───────── (loose ref to Product)
                          │ productName  │
                          │ productPrice │
                          │ productImage │
                          │ quantity     │
                          └──────────────┘
```

> **Note:** CartItem holds **snapshots** of product data (name, price, image) rather than live references. This decouples the Cart from real-time product changes — the cart reflects what the customer saw when they added the item.

---

## 3. Business Components

### 3.1 Component Overview

| Component | Unit | Responsibility | Entities Owned |
|-----------|------|---------------|----------------|
| **Product Catalog Service** | Unit 1 | Serves customer-facing product browsing, search, filtering, sorting, pagination, and product detail views | None (reads Product, Category, Image, Inventory) |
| **Shopping Cart Service** | Unit 2 | Manages cart lifecycle — add, view, update quantity, remove, persist | Cart, CartItem |
| **Admin Management Service** | Unit 3 | Product CRUD, activate/deactivate, inventory updates, inventory overview, low-stock alerts | Product, Category, Image, Inventory |

### 3.2 Component Descriptions

#### Product Catalog Service (Unit 1)

**Purpose:** Customer-facing read-only service that provides browsing, search, and product detail capabilities.

**Behaviors:**
- List active products with pagination, sorting, and filtering (by category, price range)
- Full-text search across product name and description
- Serve autocomplete suggestions for search
- Return full product detail including images and stock status
- Return list of available categories

**Data access:** Read-only access to Product, Category, Image, and Inventory data.

---

#### Shopping Cart Service (Unit 2)

**Purpose:** Manages the anonymous session-based shopping cart.

**Behaviors:**
- Create a cart (implicitly on first add, tied to session)
- Add a product to the cart (with stock validation)
- View cart contents with line totals and cart total
- Update item quantity (with stock validation)
- Remove an item from the cart
- Persist cart across sessions
- Handle stale items (product removed, out of stock)

**Data access:** Owns Cart and CartItem. Reads Product and Inventory for validation and snapshots.

---

#### Admin Management Service (Unit 3)

**Purpose:** Admin-facing service for managing products and inventory.

**Behaviors:**
- Create, read, update, and delete products
- Manage product images (add, reorder, remove)
- Activate/deactivate products
- Update stock quantities
- View inventory overview with stock status
- Generate low-stock alerts when quantity drops below threshold
- List and manage categories

**Data access:** Full read/write access to Product, Category, Image, and Inventory.

---

## 4. API Contracts

### 4.1 Product Catalog Service APIs (Customer-Facing)

#### Categories

| Method | Endpoint | Purpose | Story |
|--------|----------|---------|-------|
| GET | `/api/categories` | List all categories | US-1.2 |

**GET /api/categories**
- Response: `[ { id, name, description } ]`

---

#### Product Listing & Search

| Method | Endpoint | Purpose | Story |
|--------|----------|---------|-------|
| GET | `/api/products` | List products with filtering, sorting, pagination | US-1.1, US-1.2, US-1.3, US-1.4, US-1.5 |
| GET | `/api/products/search` | Search products by keyword | US-2.1, US-2.3 |
| GET | `/api/products/search/suggestions` | Autocomplete suggestions | US-2.2 |

**GET /api/products**
- Query params: `category` (UUID), `minPrice` (decimal), `maxPrice` (decimal), `sort` (price_asc, price_desc, name_asc, newest), `page` (int), `pageSize` (int)
- Response: `{ products: [ { id, name, price, thumbnailImage, stockStatus } ], pagination: { page, pageSize, totalItems, totalPages } }`
- Only returns products with status = `ACTIVE`

**GET /api/products/search**
- Query params: `q` (string, required), `category` (UUID, optional), `page` (int), `pageSize` (int)
- Response: Same shape as `/api/products`

**GET /api/products/search/suggestions**
- Query params: `q` (string, min 2 chars)
- Response: `[ { id, name } ]` (max 10 results)

---

#### Product Details

| Method | Endpoint | Purpose | Story |
|--------|----------|---------|-------|
| GET | `/api/products/{id}` | Get full product details | US-3.1, US-3.2, US-3.3 |

**GET /api/products/{id}**
- Response: `{ id, name, description, price, category: { id, name }, images: [ { id, url, altText, sortOrder } ], stockStatus, stockQuantity }`
- Returns 404 if product not found or not ACTIVE

---

### 4.2 Shopping Cart Service APIs

| Method | Endpoint | Purpose | Story |
|--------|----------|---------|-------|
| GET | `/api/cart` | View current cart | US-4.2 |
| POST | `/api/cart/items` | Add item to cart | US-4.1 |
| PATCH | `/api/cart/items/{itemId}` | Update item quantity | US-4.3 |
| DELETE | `/api/cart/items/{itemId}` | Remove item from cart | US-4.4 |

**GET /api/cart**
- Cart identified by session (cookie/header)
- Response: `{ id, items: [ { id, productId, productName, productPrice, productImage, quantity, lineTotal } ], totalAmount, itemCount }`
- If no cart exists for session, returns empty cart structure
- Stale items (product deleted or out of stock) are flagged with a `stale` boolean and reason (US-4.5)

**POST /api/cart/items**
- Request: `{ productId, quantity (default: 1) }`
- Validates: product exists, is active, has sufficient stock
- If product already in cart, increments quantity
- Response: Updated cart (same shape as GET)

**PATCH /api/cart/items/{itemId}**
- Request: `{ quantity }`
- Validates: quantity >= 1, does not exceed available stock
- Response: Updated cart

**DELETE /api/cart/items/{itemId}**
- Response: Updated cart

**Cart persistence (US-4.5):** Cart is identified by a session token stored in a cookie. The cart data is persisted server-side, so returning with the same session restores the cart.

---

### 4.3 Admin Management Service APIs

#### Product Management

| Method | Endpoint | Purpose | Story |
|--------|----------|---------|-------|
| GET | `/api/admin/products` | List all products (inc. inactive) | US-5.4 |
| POST | `/api/admin/products` | Create a new product | US-5.1 |
| GET | `/api/admin/products/{id}` | Get product details (admin view) | US-5.2 |
| PUT | `/api/admin/products/{id}` | Update a product | US-5.2 |
| DELETE | `/api/admin/products/{id}` | Delete a product | US-5.3 |
| PATCH | `/api/admin/products/{id}/status` | Activate/deactivate | US-5.5 |

**GET /api/admin/products**
- Query params: `category` (UUID), `status` (ACTIVE/INACTIVE), `sort` (name, price, created), `page`, `pageSize`
- Response: `{ products: [ { id, name, category, price, stockQuantity, status } ], pagination: { ... } }`

**POST /api/admin/products**
- Request: `{ name, description, price, categoryId, images: [ { url, altText } ], initialStock }`
- Validation: name required, price > 0, categoryId must exist
- Response: Created product with id, 201 status

**GET /api/admin/products/{id}**
- Response: Full product with all fields, images, inventory, regardless of status

**PUT /api/admin/products/{id}**
- Request: `{ name, description, price, categoryId, images: [ { id (if existing), url, altText, sortOrder } ] }`
- Response: Updated product

**DELETE /api/admin/products/{id}**
- Soft or hard delete (removes from catalog)
- Response: 204 No Content

**PATCH /api/admin/products/{id}/status**
- Request: `{ status: "ACTIVE" | "INACTIVE" }`
- Response: Updated product

---

#### Category Management

| Method | Endpoint | Purpose | Story |
|--------|----------|---------|-------|
| GET | `/api/admin/categories` | List categories | US-5.1 (category selection) |
| POST | `/api/admin/categories` | Create category | US-5.1 |

**POST /api/admin/categories**
- Request: `{ name, description }`
- Response: Created category, 201 status

---

#### Inventory Management

| Method | Endpoint | Purpose | Story |
|--------|----------|---------|-------|
| GET | `/api/admin/inventory` | Inventory overview | US-6.2 |
| PATCH | `/api/admin/inventory/{productId}` | Update stock quantity | US-6.1 |
| GET | `/api/admin/inventory/alerts` | View low-stock alerts | US-6.3 |

**GET /api/admin/inventory**
- Query params: `status` (IN_STOCK, LOW_STOCK, OUT_OF_STOCK), `sort` (quantity, name), `page`, `pageSize`
- Response: `{ items: [ { productId, productName, quantity, lowStockThreshold, stockStatus } ], pagination: { ... } }`
- Low-stock and out-of-stock items are visually distinguishable via `stockStatus`

**PATCH /api/admin/inventory/{productId}**
- Request: `{ quantity, lowStockThreshold (optional) }`
- Validation: quantity >= 0
- Response: Updated inventory record
- Side effect: if new quantity <= lowStockThreshold, a low-stock alert is generated

**GET /api/admin/inventory/alerts**
- Response: `[ { productId, productName, quantity, lowStockThreshold, alertType: "LOW_STOCK" | "OUT_OF_STOCK", createdAt } ]`

---

## 5. Component Interactions

### 5.1 Interaction Diagram

```
                    ┌─────────────────────────────┐
                    │      Admin Management        │
                    │         Service               │
                    │  (Unit 3)                     │
                    │                               │
                    │  Owns: Product, Category,     │
                    │        Image, Inventory       │
                    └──────────┬──────────────────┘
                               │
                  writes to shared data store
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
     ┌─────────────┐  ┌──────────────┐  ┌──────────────┐
     │  Product     │  │  Category    │  │  Inventory   │
     │  + Images    │  │              │  │              │
     └──────┬──────┘  └──────┬───────┘  └──────┬───────┘
            │                │                  │
            │    reads from shared data store   │
            │                │                  │
     ┌──────┴────────────────┴──────────────────┴──────┐
     │              Product Catalog Service              │
     │                   (Unit 1)                        │
     │                                                   │
     │  Reads: Product, Category, Image, Inventory       │
     │  Serves: browsing, search, details to customers   │
     └──────────────────────┬───────────────────────────┘
                            │
              product data (id, name, price,
              image, stock status) passed
              when customer adds to cart
                            │
                            ▼
     ┌──────────────────────────────────────────────────┐
     │              Shopping Cart Service                 │
     │                   (Unit 2)                         │
     │                                                    │
     │  Owns: Cart, CartItem                              │
     │  Reads: Product + Inventory (for stock validation) │
     └──────────────────────────────────────────────────┘
```

### 5.2 Interaction Details

| # | From | To | Interaction | Type |
|---|------|----|-------------|------|
| 1 | Admin Service | Data Store | Writes product, category, image, inventory data | Direct DB write |
| 2 | Catalog Service | Data Store | Reads product, category, image, inventory data | Direct DB read |
| 3 | Cart Service | Catalog Service | Fetches product details and stock status when adding to cart or validating quantities | Internal API call: `GET /api/products/{id}` |
| 4 | Cart Service | Data Store | Reads/writes cart and cart item data | Direct DB read/write |

### 5.3 Key Design Decisions

- **Shared data store:** All three components read/write to the same database. The Admin Service is the sole writer for product/inventory data; the Catalog Service is a reader. This is simpler than event-driven synchronization for this scale.
- **Cart snapshots:** CartItem stores product name, price, and image at add-time. This avoids the cart breaking if a product is later edited or deleted.
- **Stock validation at cart boundaries:** Stock is validated when adding to cart and updating quantity. The cart does not reserve stock (no inventory locking).
- **Session-based cart:** Cart is identified by a session token in a cookie. No user authentication required.

---

## 6. User Story Traceability

| Story | Component | API Endpoint(s) |
|-------|-----------|-----------------|
| **US-1.1** View product listing | Product Catalog Service | `GET /api/products` |
| **US-1.2** Browse by category | Product Catalog Service | `GET /api/categories`, `GET /api/products?category=` |
| **US-1.3** Paginate listings | Product Catalog Service | `GET /api/products?page=&pageSize=` |
| **US-1.4** Sort listings | Product Catalog Service | `GET /api/products?sort=` |
| **US-1.5** Filter by price range | Product Catalog Service | `GET /api/products?minPrice=&maxPrice=` |
| **US-2.1** Search by keyword | Product Catalog Service | `GET /api/products/search?q=` |
| **US-2.2** Search autocomplete | Product Catalog Service | `GET /api/products/search/suggestions?q=` |
| **US-2.3** Search within category | Product Catalog Service | `GET /api/products/search?q=&category=` |
| **US-3.1** View product detail | Product Catalog Service | `GET /api/products/{id}` |
| **US-3.2** View product images | Product Catalog Service | `GET /api/products/{id}` (images array) |
| **US-3.3** View availability | Product Catalog Service | `GET /api/products/{id}` (stockStatus) |
| **US-4.1** Add to cart | Shopping Cart Service | `POST /api/cart/items` |
| **US-4.2** View cart | Shopping Cart Service | `GET /api/cart` |
| **US-4.3** Update quantity | Shopping Cart Service | `PATCH /api/cart/items/{itemId}` |
| **US-4.4** Remove from cart | Shopping Cart Service | `DELETE /api/cart/items/{itemId}` |
| **US-4.5** Cart persistence | Shopping Cart Service | Session cookie + server-side storage |
| **US-5.1** Create product | Admin Management Service | `POST /api/admin/products`, `POST /api/admin/categories` |
| **US-5.2** Edit product | Admin Management Service | `PUT /api/admin/products/{id}` |
| **US-5.3** Delete product | Admin Management Service | `DELETE /api/admin/products/{id}` |
| **US-5.4** Admin product list | Admin Management Service | `GET /api/admin/products` |
| **US-5.5** Activate/deactivate | Admin Management Service | `PATCH /api/admin/products/{id}/status` |
| **US-6.1** Update stock | Admin Management Service | `PATCH /api/admin/inventory/{productId}` |
| **US-6.2** Inventory overview | Admin Management Service | `GET /api/admin/inventory` |
| **US-6.3** Low-stock alerts | Admin Management Service | `GET /api/admin/inventory/alerts` |

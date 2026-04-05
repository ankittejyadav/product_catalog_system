# Units — Product Catalog System

**Date:** 2026-04-05
**Version:** 1.0

---

## Units Overview

| Unit | Name | Stories | Team Focus |
|------|------|---------|------------|
| 1 | Product Catalog (Customer) | US-1.1–1.5, US-2.1–2.3, US-3.1–3.3 | Customer-facing browsing, search, and product details |
| 2 | Shopping Cart | US-4.1–4.5 | Cart state management and customer cart experience |
| 3 | Admin Product & Inventory Management | US-5.1–5.5, US-6.1–6.3 | Admin CRUD operations on products and inventory |

### Integration Points (Cross-Unit Dependencies)

```
┌─────────────────────┐       reads product data        ┌─────────────────────┐
│  Unit 1: Product     │◄──────────────────────────────── │  Unit 3: Admin       │
│  Catalog (Customer)  │   (products created/updated by   │  Product & Inventory │
│                      │    admin become visible to        │  Management          │
│                      │    customers)                     │                      │
└──────────┬──────────┘                                   └─────────────────────┘
           │                                                        │
           │ product data                              stock levels │
           │ (name, price, images,                     (inventory   │
           │  availability)                             updates)    │
           ▼                                                        │
┌─────────────────────┐                                             │
│  Unit 2: Shopping    │◄───────────────────────────────────────────┘
│  Cart               │   (cart validates stock availability
│                      │    against inventory)
└─────────────────────┘
```

**Key integration contracts:**

| From | To | Contract | Type |
|------|----|----------|------|
| Unit 3 → Unit 1 | Admin writes product data; Catalog reads it | Shared product data store (product name, description, price, category, images, active status) | Data dependency |
| Unit 3 → Unit 2 | Admin writes inventory; Cart reads stock levels | Stock quantity for availability validation | Data dependency |
| Unit 1 → Unit 2 | Catalog provides product reference; Cart consumes it | Product ID, name, price, image (passed when adding to cart) | Interface dependency |

---

## Unit 1 — Product Catalog (Customer)

**Description:** Covers all customer-facing functionality for discovering and viewing products — browsing, filtering, sorting, searching, and viewing product details. This unit owns the read-side experience of the product data.

**Dependencies:**
- Depends on **Unit 3** for product data (products must exist before they can be browsed).

**Stories:** 11 total (7 Must Have, 2 Should Have, 2 Nice to Have)

---

### US-1.1: View product listing page
**As a** Customer, **I want to** see a listing of available products, **so that** I can browse what is available for purchase.

**Priority:** Must Have

**Acceptance Criteria:**
- Products are displayed in a grid/list layout with thumbnail image, name, and price.
- Only products that are active/published are visible to customers.
- The page loads within acceptable performance thresholds.

---

### US-1.2: Browse products by category
**As a** Customer, **I want to** filter products by category, **so that** I can narrow down products to a specific type I am interested in.

**Priority:** Must Have

**Acceptance Criteria:**
- Categories are displayed as a navigation element (sidebar, top nav, or dropdown).
- Selecting a category shows only products belonging to that category.
- An "All Products" or equivalent option resets the filter.

---

### US-1.3: Paginate through product listings
**As a** Customer, **I want to** navigate through pages of products, **so that** I can browse large catalogs without overwhelming page loads.

**Priority:** Must Have

**Acceptance Criteria:**
- Products are displayed in fixed-size pages (e.g., 12, 24, or 48 per page).
- Pagination controls (next, previous, page numbers) are visible.
- Current page is clearly indicated.

---

### US-1.4: Sort product listings
**As a** Customer, **I want to** sort products by criteria such as price, name, or newest, **so that** I can find products that match my preference quickly.

**Priority:** Should Have

**Acceptance Criteria:**
- Sort options include: Price (low to high), Price (high to low), Name (A–Z), Newest first.
- Selected sort order persists while browsing within the same session.
- Default sort order is applied when no selection is made.

---

### US-1.5: Filter products by price range
**As a** Customer, **I want to** filter products within a specific price range, **so that** I can find products within my budget.

**Priority:** Should Have

**Acceptance Criteria:**
- A price range filter (min/max input or slider) is available on the listing page.
- Applying the filter updates the product list to show only matching products.
- Filter can be cleared to show all products again.

---

### US-2.1: Search products by keyword
**As a** Customer, **I want to** search for products using keywords, **so that** I can quickly find specific products I am looking for.

**Priority:** Must Have

**Acceptance Criteria:**
- A search bar is prominently placed and accessible from all pages.
- Search matches against product name and description.
- Results are displayed on a search results page with the same layout as the product listing.
- A message is shown when no results are found.

---

### US-2.2: See search suggestions/autocomplete
**As a** Customer, **I want to** see search suggestions as I type, **so that** I can find products faster and correct potential typos.

**Priority:** Nice to Have

**Acceptance Criteria:**
- Suggestions appear after typing at least 2 characters.
- Suggestions show product names that match the input.
- Clicking a suggestion navigates directly to the product or executes the search.

---

### US-2.3: Search with category context
**As a** Customer, **I want to** search within a specific category, **so that** I can get more relevant results.

**Priority:** Nice to Have

**Acceptance Criteria:**
- An option to scope search to the currently selected category is available.
- Results respect the category scope when applied.
- Scope can be removed to search across all categories.

---

### US-3.1: View product detail page
**As a** Customer, **I want to** view a detailed page for a single product, **so that** I can see all relevant information before making a purchase decision.

**Priority:** Must Have

**Acceptance Criteria:**
- Product detail page shows: name, description, price, image(s), and availability status.
- Page is accessible by clicking a product from listings or search results.
- Page displays a clear call-to-action to add the item to the cart.

---

### US-3.2: View product images
**As a** Customer, **I want to** see one or more images of the product, **so that** I can visually assess the product.

**Priority:** Must Have

**Acceptance Criteria:**
- At least one product image is displayed.
- If multiple images exist, a gallery or carousel allows browsing through them.
- Images can be enlarged or zoomed.

---

### US-3.3: View product availability
**As a** Customer, **I want to** see whether a product is in stock, **so that** I know if I can purchase it.

**Priority:** Must Have

**Acceptance Criteria:**
- Stock status is clearly displayed (e.g., "In Stock", "Out of Stock", "Low Stock").
- Out-of-stock products disable the "Add to Cart" button.

---

## Unit 2 — Shopping Cart

**Description:** Covers all shopping cart functionality — adding items, viewing the cart, updating quantities, removing items, and cart persistence. This unit owns the cart data model and state independently from the product catalog.

**Dependencies:**
- Depends on **Unit 1** for product reference data (product ID, name, price, image passed at add-to-cart time).
- Depends on **Unit 3** for stock availability validation (quantity cannot exceed available stock).

**Stories:** 5 total (4 Must Have, 1 Should Have)

---

### US-4.1: Add product to cart
**As a** Customer, **I want to** add a product to my shopping cart, **so that** I can collect items I intend to purchase.

**Priority:** Must Have

**Acceptance Criteria:**
- An "Add to Cart" button is present on the product detail page.
- Clicking the button adds the product with a default quantity of 1.
- A confirmation message or visual indicator confirms the item was added.
- Cart item count is updated in the header/nav.

---

### US-4.2: View shopping cart
**As a** Customer, **I want to** view the contents of my shopping cart, **so that** I can review what I plan to purchase.

**Priority:** Must Have

**Acceptance Criteria:**
- Cart page shows each item with name, image thumbnail, price, quantity, and line total.
- A cart total (sum of all line totals) is displayed.
- Cart is accessible via a persistent icon/link in the header.

---

### US-4.3: Update item quantity in cart
**As a** Customer, **I want to** change the quantity of an item in my cart, **so that** I can buy more or fewer of a product.

**Priority:** Must Have

**Acceptance Criteria:**
- Quantity can be adjusted via input field or increment/decrement controls.
- Line total and cart total update when quantity changes.
- Quantity cannot exceed available stock.
- Quantity of 0 removes the item from the cart (or a minimum of 1 is enforced with a separate remove action).

---

### US-4.4: Remove item from cart
**As a** Customer, **I want to** remove an item from my cart, **so that** I can discard products I no longer want.

**Priority:** Must Have

**Acceptance Criteria:**
- A "Remove" button/icon is available for each cart item.
- Removing an item updates the cart total immediately.
- An empty cart displays an appropriate message (e.g., "Your cart is empty").

---

### US-4.5: Cart persistence
**As a** Customer, **I want to** have my cart contents persist across browser sessions, **so that** I don't lose my selections if I leave and return.

**Priority:** Should Have

**Acceptance Criteria:**
- Cart data is persisted (local storage, session, or server-side).
- Returning to the site restores the previous cart state.
- Stale items (e.g., products since removed or gone out of stock) are handled gracefully.

---

## Unit 3 — Admin Product & Inventory Management

**Description:** Covers all admin-facing functionality for managing the product catalog and inventory levels. This unit owns the write-side of the product data model — creating, updating, deleting products, managing active/inactive status, and maintaining stock quantities.

**Dependencies:**
- No upstream unit dependencies. This is the foundational data-producing unit.
- **Unit 1** and **Unit 2** depend on data produced by this unit.

**Stories:** 8 total (6 Must Have, 1 Should Have, 1 Nice to Have)

---

### US-5.1: Create a new product
**As an** Admin, **I want to** create a new product entry, **so that** it becomes available in the catalog for customers.

**Priority:** Must Have

**Acceptance Criteria:**
- A form allows entry of: name, description, price, category, image(s), and initial stock quantity.
- Validation ensures required fields are filled and price is a positive number.
- On successful creation, the product appears in the admin product list.

---

### US-5.2: Edit an existing product
**As an** Admin, **I want to** edit product details, **so that** I can keep product information accurate and up to date.

**Priority:** Must Have

**Acceptance Criteria:**
- All product fields (name, description, price, category, images) are editable.
- Changes are saved and reflected immediately in the catalog.
- Validation rules are the same as product creation.

---

### US-5.3: Delete a product
**As an** Admin, **I want to** delete a product from the catalog, **so that** discontinued or erroneous products are removed.

**Priority:** Must Have

**Acceptance Criteria:**
- A delete action is available for each product in the admin list.
- A confirmation prompt prevents accidental deletion.
- Deleted products are no longer visible to customers.

---

### US-5.4: View admin product list
**As an** Admin, **I want to** see a list of all products (including inactive ones), **so that** I can manage the full catalog.

**Priority:** Must Have

**Acceptance Criteria:**
- Admin product list shows: name, category, price, stock quantity, and status (active/inactive).
- List supports sorting and basic filtering (by category, status).
- Each row provides quick actions (edit, delete).

---

### US-5.5: Activate/deactivate a product
**As an** Admin, **I want to** activate or deactivate a product without deleting it, **so that** I can temporarily hide products from the catalog.

**Priority:** Should Have

**Acceptance Criteria:**
- A toggle or status control allows setting a product to active or inactive.
- Inactive products are hidden from customer-facing pages but remain in the admin list.
- Status change takes effect immediately.

---

### US-6.1: Update stock quantity
**As an** Admin, **I want to** update the stock quantity for a product, **so that** inventory levels reflect actual availability.

**Priority:** Must Have

**Acceptance Criteria:**
- Stock quantity can be edited from the product edit page or a dedicated inventory view.
- Quantity must be a non-negative integer.
- Changes are reflected immediately in customer-facing availability status.

---

### US-6.2: View inventory overview
**As an** Admin, **I want to** see an overview of inventory levels across all products, **so that** I can identify low-stock or out-of-stock items quickly.

**Priority:** Must Have

**Acceptance Criteria:**
- An inventory dashboard/list shows product name, current stock, and status.
- Low-stock items (below a defined threshold) are visually highlighted.
- Out-of-stock items are clearly flagged.

---

### US-6.3: Receive low-stock alerts
**As an** Admin, **I want to** be notified when a product's stock falls below a threshold, **so that** I can reorder before it runs out.

**Priority:** Nice to Have

**Acceptance Criteria:**
- A configurable low-stock threshold exists per product or globally.
- When stock drops below the threshold, an alert/notification is generated.
- Alerts are visible in the admin dashboard.

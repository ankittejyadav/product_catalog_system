import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from './components/admin/AdminLayout';
import ProductList from './components/admin/ProductList';
import ProductForm from './components/admin/ProductForm';
import InventoryPage from './components/admin/InventoryPage';
import AlertsPage from './components/admin/AlertsPage';
import CustomerLayout from './components/catalog/CustomerLayout';
import ProductGrid from './components/catalog/ProductGrid';
import ProductDetail from './components/catalog/ProductDetail';
import CartPage from './components/catalog/CartPage';
import { getCart } from './services/cartApi';

function App() {
  const [mode, setMode] = useState('catalog');

  // Admin state
  const [adminPage, setAdminPage] = useState('products');
  const [editProductId, setEditProductId] = useState(null);

  // Catalog state
  const [category, setCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewProductId, setViewProductId] = useState(null);
  const [showCart, setShowCart] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    getCart().then((c) => setCartCount(c.itemCount)).catch(() => {});
  }, []);

  const handleCartUpdate = useCallback((count) => setCartCount(count), []);

  const modeToggle = (
    <div style={{ position: 'fixed', bottom: 16, right: 16, zIndex: 100 }}>
      <button onClick={() => { setMode(mode === 'catalog' ? 'admin' : 'catalog'); }}
        style={{ padding: '10px 20px', background: '#333', color: 'white', border: 'none', borderRadius: 20, cursor: 'pointer', fontSize: 13, boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
        Switch to {mode === 'catalog' ? 'Admin' : 'Catalog'}
      </button>
    </div>
  );

  if (mode === 'admin') {
    const handleAdminNav = (p) => { setAdminPage(p); setEditProductId(null); };
    const renderAdminPage = () => {
      if (adminPage === 'products' && editProductId) {
        return <ProductForm productId={editProductId} onSave={() => { setEditProductId(null); setAdminPage('products'); }} onCancel={() => setEditProductId(null)} />;
      }
      if (adminPage === 'newProduct') {
        return <ProductForm onSave={() => setAdminPage('products')} onCancel={() => setAdminPage('products')} />;
      }
      if (adminPage === 'inventory') return <InventoryPage />;
      if (adminPage === 'alerts') return <AlertsPage />;
      return <ProductList onEdit={(id) => setEditProductId(id)} onCreate={() => setAdminPage('newProduct')} />;
    };
    return (
      <>
        <AdminLayout currentPage={adminPage === 'newProduct' ? 'products' : adminPage} onNavigate={handleAdminNav}>
          {renderAdminPage()}
        </AdminLayout>
        {modeToggle}
      </>
    );
  }

  const renderCatalogContent = () => {
    if (showCart) return <CartPage onBack={() => setShowCart(false)} onCartUpdate={handleCartUpdate} />;
    if (viewProductId) return <ProductDetail productId={viewProductId} onBack={() => setViewProductId(null)} onCartUpdate={handleCartUpdate} />;
    return <ProductGrid category={category} searchQuery={searchQuery} onProductClick={(id) => setViewProductId(id)} />;
  };

  return (
    <>
      <CustomerLayout
        currentCategory={category}
        onCategoryChange={(c) => { setCategory(c); setSearchQuery(''); setViewProductId(null); setShowCart(false); }}
        onSearch={(q) => { setSearchQuery(q); setViewProductId(null); setShowCart(false); }}
        onProductClick={(id) => { setViewProductId(id); setShowCart(false); }}
        cartCount={cartCount}
        onCartClick={() => { setShowCart(true); setViewProductId(null); }}
      >
        {renderCatalogContent()}
      </CustomerLayout>
      {modeToggle}
    </>
  );
}

export default App;

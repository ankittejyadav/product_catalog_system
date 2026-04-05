import React, { useState, useEffect, useRef } from 'react';
import { getCategories, getSearchSuggestions } from '../../services/catalogApi';

export default function CustomerLayout({ children, currentCategory, onCategoryChange, onSearch, onProductClick, cartCount = 0, onCartClick }) {
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    if (searchQuery.length < 2) { setSuggestions([]); return; }
    const timer = setTimeout(() => {
      getSearchSuggestions(searchQuery).then(setSuggestions).catch(() => {});
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggestions(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) { onSearch(searchQuery.trim()); setShowSuggestions(false); }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', minHeight: '100vh', background: '#f5f5f5' }}>
      <header style={{ background: '#1a1a2e', color: 'white', padding: '16px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 24 }}>
          <h1 style={{ margin: 0, fontSize: 20, cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => { onCategoryChange(''); setSearchQuery(''); }}>Product Catalog</h1>
          <div ref={searchRef} style={{ position: 'relative', flex: 1, maxWidth: 500 }}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex' }}>
              <input
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="Search products..."
                style={{ flex: 1, padding: '8px 12px', border: 'none', borderRadius: '4px 0 0 4px', fontSize: 14 }}
              />
              <button type="submit" style={{ padding: '8px 16px', background: '#e94560', color: 'white', border: 'none', borderRadius: '0 4px 4px 0', cursor: 'pointer' }}>Search</button>
            </form>
            {showSuggestions && suggestions.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', borderRadius: '0 0 4px 4px', boxShadow: '0 4px 8px rgba(0,0,0,0.2)', zIndex: 10 }}>
                {suggestions.map((s) => (
                  <div key={s.id} onClick={() => { onProductClick(s.id); setShowSuggestions(false); setSearchQuery(''); }}
                    style={{ padding: '8px 12px', cursor: 'pointer', color: '#333', borderBottom: '1px solid #eee' }}
                    onMouseEnter={(e) => e.target.style.background = '#f0f0f0'}
                    onMouseLeave={(e) => e.target.style.background = 'white'}>
                    {s.name}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button onClick={onCartClick} style={{ background: 'none', border: '2px solid white', borderRadius: 4, color: 'white', padding: '8px 16px', cursor: 'pointer', fontSize: 14, whiteSpace: 'nowrap', position: 'relative' }}>
            &#128722; Cart{cartCount > 0 && <span style={{ background: '#e94560', borderRadius: '50%', padding: '2px 6px', fontSize: 11, marginLeft: 6 }}>{cartCount}</span>}
          </button>
        </div>
      </header>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', gap: 24, padding: 24 }}>
        <aside style={{ width: 200, flexShrink: 0 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Categories</h3>
          <div style={{ background: 'white', borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            <div onClick={() => { onCategoryChange(''); setSearchQuery(''); }}
              style={{ padding: '10px 16px', cursor: 'pointer', background: !currentCategory ? '#e94560' : 'white', color: !currentCategory ? 'white' : '#333', fontSize: 14 }}>
              All Products
            </div>
            {categories.map((c) => (
              <div key={c.id} onClick={() => { onCategoryChange(c.id); setSearchQuery(''); }}
                style={{ padding: '10px 16px', cursor: 'pointer', borderTop: '1px solid #eee', background: currentCategory === c.id ? '#e94560' : 'white', color: currentCategory === c.id ? 'white' : '#333', fontSize: 14 }}>
                {c.name}
              </div>
            ))}
          </div>
        </aside>
        <main style={{ flex: 1 }}>{children}</main>
      </div>
    </div>
  );
}

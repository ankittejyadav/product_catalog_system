import React, { useState, useEffect, useCallback } from 'react';
import { getProducts, searchProducts } from '../../services/catalogApi';

export default function ProductGrid({ category, searchQuery, onProductClick }) {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 12, totalItems: 0, totalPages: 0 });
  const [sort, setSort] = useState('newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const loadProducts = useCallback(async (page = 1) => {
    let data;
    if (searchQuery) {
      const params = { q: searchQuery, page, pageSize: 12 };
      if (category) params.category = category;
      data = await searchProducts(params);
    } else {
      const params = { page, pageSize: 12, sort };
      if (category) params.category = category;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      data = await getProducts(params);
    }
    setProducts(data.products);
    setPagination(data.pagination);
  }, [category, searchQuery, sort, minPrice, maxPrice]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const stockBadge = (status) => ({
    padding: '2px 6px', borderRadius: 8, fontSize: 11, fontWeight: 'bold',
    background: status === 'IN_STOCK' ? '#d4edda' : status === 'LOW_STOCK' ? '#fff3cd' : '#f8d7da',
    color: status === 'IN_STOCK' ? '#155724' : status === 'LOW_STOCK' ? '#856404' : '#721c24',
  });

  return (
    <div>
      {!searchQuery && (
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          <select value={sort} onChange={(e) => setSort(e.target.value)} style={selectStyle}>
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A-Z</option>
          </select>
          <input type="number" placeholder="Min $" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} style={{ ...selectStyle, width: 90 }} />
          <input type="number" placeholder="Max $" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} style={{ ...selectStyle, width: 90 }} />
          {(minPrice || maxPrice) && (
            <button onClick={() => { setMinPrice(''); setMaxPrice(''); }} style={{ ...selectStyle, cursor: 'pointer', background: '#eee' }}>Clear Price</button>
          )}
        </div>
      )}

      {searchQuery && <h3 style={{ margin: '0 0 16px' }}>Search results for "{searchQuery}"</h3>}

      {products.length === 0 ? (
        <div style={{ background: 'white', padding: 48, borderRadius: 8, textAlign: 'center', color: '#999' }}>
          {searchQuery ? 'No products found for your search.' : 'No products available.'}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {products.map((p) => (
            <div key={p.id} onClick={() => onProductClick(p.id)}
              style={{ background: 'white', borderRadius: 8, overflow: 'hidden', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', transition: 'box-shadow 0.2s' }}
              onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)'}
              onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)'}>
              <div style={{ height: 160, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {p.thumbnailImage
                  ? <img src={p.thumbnailImage} alt={p.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'cover' }} />
                  : <span style={{ color: '#ccc', fontSize: 48 }}>&#128247;</span>}
              </div>
              <div style={{ padding: 12 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 16, fontWeight: 'bold', color: '#e94560' }}>${p.price.toFixed(2)}</span>
                  <span style={stockBadge(p.stockStatus)}>{p.stockStatus.replace('_', ' ')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
          <button disabled={pagination.page <= 1} onClick={() => loadProducts(pagination.page - 1)} style={btnPage}>Previous</button>
          <span style={{ padding: '8px 12px', fontSize: 14 }}>Page {pagination.page} of {pagination.totalPages}</span>
          <button disabled={pagination.page >= pagination.totalPages} onClick={() => loadProducts(pagination.page + 1)} style={btnPage}>Next</button>
        </div>
      )}
    </div>
  );
}

const selectStyle = { padding: '8px 12px', border: '1px solid #ddd', borderRadius: 4, fontSize: 14 };
const btnPage = { padding: '8px 16px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer', fontSize: 14 };

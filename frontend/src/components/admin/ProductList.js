import React, { useState, useEffect, useCallback } from 'react';
import { getAdminProducts, deleteProduct, updateProductStatus, getCategories } from '../../services/api';

export default function ProductList({ onEdit, onCreate }) {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ category: '', status: '', sort: 'created' });

  const loadProducts = useCallback(async (page = 1) => {
    const params = { page, pageSize: 10, sort: filters.sort };
    if (filters.category) params.category = filters.category;
    if (filters.status) params.status = filters.status;
    const data = await getAdminProducts(params);
    setProducts(data.products);
    setPagination(data.pagination);
  }, [filters]);

  useEffect(() => {
    loadProducts();
    getCategories().then(setCategories).catch(() => {});
  }, [loadProducts]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    await deleteProduct(id);
    loadProducts(pagination.page);
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await updateProductStatus(id, newStatus);
    loadProducts(pagination.page);
  };

  const statusBadge = (status) => ({
    padding: '2px 8px',
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 'bold',
    background: status === 'ACTIVE' ? '#d4edda' : '#f8d7da',
    color: status === 'ACTIVE' ? '#155724' : '#721c24',
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Products</h2>
        <button onClick={onCreate} style={btnPrimary}>+ New Product</button>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} style={selectStyle}>
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} style={selectStyle}>
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
        <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })} style={selectStyle}>
          <option value="created">Newest</option>
          <option value="name">Name</option>
          <option value="price">Price</option>
        </select>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <thead>
          <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
            <th style={th}>Name</th>
            <th style={th}>Category</th>
            <th style={th}>Price</th>
            <th style={th}>Stock</th>
            <th style={th}>Status</th>
            <th style={th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.length === 0 && (
            <tr><td colSpan={6} style={{ padding: 24, textAlign: 'center', color: '#999' }}>No products found</td></tr>
          )}
          {products.map((p) => (
            <tr key={p.id} style={{ borderTop: '1px solid #eee' }}>
              <td style={td}>{p.name}</td>
              <td style={td}>{p.category}</td>
              <td style={td}>${p.price.toFixed(2)}</td>
              <td style={td}>{p.stockQuantity}</td>
              <td style={td}><span style={statusBadge(p.status)}>{p.status}</span></td>
              <td style={td}>
                <button onClick={() => onEdit(p.id)} style={btnSmall}>Edit</button>{' '}
                <button onClick={() => handleToggleStatus(p.id, p.status)} style={btnSmall}>
                  {p.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                </button>{' '}
                <button onClick={() => handleDelete(p.id, p.name)} style={{ ...btnSmall, color: '#dc3545' }}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          <button disabled={pagination.page <= 1} onClick={() => loadProducts(pagination.page - 1)} style={btnSmall}>Previous</button>
          <span style={{ padding: '6px 12px' }}>Page {pagination.page} of {pagination.totalPages}</span>
          <button disabled={pagination.page >= pagination.totalPages} onClick={() => loadProducts(pagination.page + 1)} style={btnSmall}>Next</button>
        </div>
      )}
    </div>
  );
}

const btnPrimary = { padding: '10px 20px', background: '#e94560', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14, fontWeight: 'bold' };
const btnSmall = { padding: '4px 12px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer', fontSize: 13 };
const selectStyle = { padding: '8px 12px', border: '1px solid #ddd', borderRadius: 4, fontSize: 14 };
const th = { padding: '12px 16px', fontSize: 13, fontWeight: 600 };
const td = { padding: '10px 16px', fontSize: 14 };

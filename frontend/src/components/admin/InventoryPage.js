import React, { useState, useEffect, useCallback } from 'react';
import { getInventory, updateInventory } from '../../services/api';

export default function InventoryPage() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [filter, setFilter] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editQty, setEditQty] = useState(0);
  const [editThreshold, setEditThreshold] = useState(10);

  const loadInventory = useCallback(async (page = 1) => {
    const params = { page, pageSize: 10, sort: 'name' };
    if (filter) params.status = filter;
    const data = await getInventory(params);
    setItems(data.items);
    setPagination(data.pagination);
  }, [filter]);

  useEffect(() => { loadInventory(); }, [loadInventory]);

  const startEdit = (item) => {
    setEditingId(item.productId);
    setEditQty(item.quantity);
    setEditThreshold(item.lowStockThreshold);
  };

  const saveEdit = async (productId) => {
    await updateInventory(productId, { quantity: parseInt(editQty), lowStockThreshold: parseInt(editThreshold) });
    setEditingId(null);
    loadInventory(pagination.page);
  };

  const statusStyle = (status) => ({
    padding: '2px 8px', borderRadius: 12, fontSize: 12, fontWeight: 'bold',
    background: status === 'IN_STOCK' ? '#d4edda' : status === 'LOW_STOCK' ? '#fff3cd' : '#f8d7da',
    color: status === 'IN_STOCK' ? '#155724' : status === 'LOW_STOCK' ? '#856404' : '#721c24',
  });

  return (
    <div>
      <h2>Inventory Overview</h2>
      <div style={{ marginBottom: 16 }}>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} style={selectStyle}>
          <option value="">All Stock Levels</option>
          <option value="IN_STOCK">In Stock</option>
          <option value="LOW_STOCK">Low Stock</option>
          <option value="OUT_OF_STOCK">Out of Stock</option>
        </select>
      </div>

      <table style={tableStyle}>
        <thead>
          <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
            <th style={th}>Product</th>
            <th style={th}>Quantity</th>
            <th style={th}>Low Stock Threshold</th>
            <th style={th}>Status</th>
            <th style={th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 && (
            <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center', color: '#999' }}>No inventory items found</td></tr>
          )}
          {items.map((item) => (
            <tr key={item.productId} style={{ borderTop: '1px solid #eee' }}>
              <td style={td}>{item.productName}</td>
              <td style={td}>
                {editingId === item.productId
                  ? <input type="number" min="0" value={editQty} onChange={(e) => setEditQty(e.target.value)} style={{ ...inputSmall, width: 80 }} />
                  : item.quantity}
              </td>
              <td style={td}>
                {editingId === item.productId
                  ? <input type="number" min="0" value={editThreshold} onChange={(e) => setEditThreshold(e.target.value)} style={{ ...inputSmall, width: 80 }} />
                  : item.lowStockThreshold}
              </td>
              <td style={td}><span style={statusStyle(item.stockStatus)}>{item.stockStatus.replace('_', ' ')}</span></td>
              <td style={td}>
                {editingId === item.productId ? (
                  <>
                    <button onClick={() => saveEdit(item.productId)} style={btnSmall}>Save</button>{' '}
                    <button onClick={() => setEditingId(null)} style={btnSmall}>Cancel</button>
                  </>
                ) : (
                  <button onClick={() => startEdit(item)} style={btnSmall}>Update</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          <button disabled={pagination.page <= 1} onClick={() => loadInventory(pagination.page - 1)} style={btnSmall}>Previous</button>
          <span style={{ padding: '6px 12px' }}>Page {pagination.page} of {pagination.totalPages}</span>
          <button disabled={pagination.page >= pagination.totalPages} onClick={() => loadInventory(pagination.page + 1)} style={btnSmall}>Next</button>
        </div>
      )}
    </div>
  );
}

const tableStyle = { width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' };
const th = { padding: '12px 16px', fontSize: 13, fontWeight: 600 };
const td = { padding: '10px 16px', fontSize: 14 };
const btnSmall = { padding: '4px 12px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer', fontSize: 13 };
const selectStyle = { padding: '8px 12px', border: '1px solid #ddd', borderRadius: 4, fontSize: 14 };
const inputSmall = { padding: '4px 8px', border: '1px solid #ddd', borderRadius: 4, fontSize: 14 };

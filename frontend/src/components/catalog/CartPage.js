import React, { useState, useEffect } from 'react';
import { getCart, updateCartItem, removeCartItem } from '../../services/cartApi';

export default function CartPage({ onBack, onCartUpdate }) {
  const [cart, setCart] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getCart().then((c) => { setCart(c); onCartUpdate(c.itemCount); }).catch(() => setError('Failed to load cart'));
  }, [onCartUpdate]);

  const handleUpdateQty = async (itemId, qty) => {
    try {
      const updated = await updateCartItem(itemId, qty);
      setCart(updated);
      onCartUpdate(updated.itemCount);
    } catch (err) {
      setError(err.message);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleRemove = async (itemId) => {
    const updated = await removeCartItem(itemId);
    setCart(updated);
    onCartUpdate(updated.itemCount);
  };

  if (!cart) return <div style={{ padding: 48, textAlign: 'center' }}>Loading...</div>;

  return (
    <div>
      <button onClick={onBack} style={btnBack}>&#8592; Continue Shopping</button>
      <h2 style={{ margin: '16px 0' }}>Shopping Cart</h2>
      {error && <div style={errorStyle}>{error}</div>}

      {cart.items.length === 0 ? (
        <div style={{ background: 'white', padding: 48, borderRadius: 8, textAlign: 'center', color: '#999', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          Your cart is empty.
        </div>
      ) : (
        <>
          <div style={{ background: 'white', borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            {cart.items.map((item, idx) => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 16, borderTop: idx > 0 ? '1px solid #eee' : 'none', opacity: item.stale ? 0.5 : 1 }}>
                <div style={{ width: 64, height: 64, background: '#f0f0f0', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
                  {item.productImage
                    ? <img src={item.productImage} alt={item.productName} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'cover' }} />
                    : <span style={{ color: '#ccc', fontSize: 24 }}>&#128247;</span>}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{item.productName}</div>
                  <div style={{ color: '#e94560', fontSize: 14 }}>${item.productPrice.toFixed(2)}</div>
                  {item.stale && <div style={{ color: '#dc3545', fontSize: 12, marginTop: 4 }}>{item.staleReason}</div>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button onClick={() => handleUpdateQty(item.id, item.quantity - 1 >= 1 ? item.quantity - 1 : 1)} style={qtyBtn} disabled={item.quantity <= 1}>-</button>
                  <span style={{ width: 32, textAlign: 'center', fontWeight: 600 }}>{item.quantity}</span>
                  <button onClick={() => handleUpdateQty(item.id, item.quantity + 1)} style={qtyBtn}>+</button>
                </div>
                <div style={{ width: 80, textAlign: 'right', fontWeight: 600 }}>${item.lineTotal.toFixed(2)}</div>
                <button onClick={() => handleRemove(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc3545', fontSize: 18, padding: 4 }} title="Remove">&#10005;</button>
              </div>
            ))}
          </div>
          <div style={{ background: 'white', borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: 24, marginTop: 16, textAlign: 'right' }}>
            <div style={{ fontSize: 14, color: '#666', marginBottom: 4 }}>{cart.itemCount} item{cart.itemCount !== 1 ? 's' : ''} in cart</div>
            <div style={{ fontSize: 24, fontWeight: 'bold' }}>Total: ${cart.totalAmount.toFixed(2)}</div>
          </div>
        </>
      )}
    </div>
  );
}

const btnBack = { padding: '8px 16px', background: 'white', border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer', fontSize: 14 };
const qtyBtn = { width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer', fontSize: 16 };
const errorStyle = { padding: 12, background: '#f8d7da', color: '#721c24', borderRadius: 4, marginBottom: 16 };

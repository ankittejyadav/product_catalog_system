import React, { useState, useEffect } from 'react';
import { getProductDetail } from '../../services/catalogApi';
import { addToCart } from '../../services/cartApi';

export default function ProductDetail({ productId, onBack, onCartUpdate }) {
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    getProductDetail(productId)
      .then((p) => { setProduct(p); setSelectedImage(0); setAdded(false); })
      .catch(() => setError('Product not found'));
  }, [productId]);

  const handleAddToCart = async () => {
    try {
      const cart = await addToCart(product.id);
      if (onCartUpdate) onCartUpdate(cart.itemCount);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      setError(err.message);
      setTimeout(() => setError(''), 3000);
    }
  };

  if (error && !product) return (
    <div>
      <button onClick={onBack} style={btnBack}>&#8592; Back to products</button>
      <div style={{ background: 'white', padding: 48, borderRadius: 8, textAlign: 'center', color: '#999', marginTop: 16 }}>{error}</div>
    </div>
  );

  if (!product) return <div style={{ padding: 48, textAlign: 'center' }}>Loading...</div>;

  const stockStyle = {
    padding: '4px 12px', borderRadius: 12, fontSize: 14, fontWeight: 'bold',
    background: product.stockStatus === 'IN_STOCK' ? '#d4edda' : product.stockStatus === 'LOW_STOCK' ? '#fff3cd' : '#f8d7da',
    color: product.stockStatus === 'IN_STOCK' ? '#155724' : product.stockStatus === 'LOW_STOCK' ? '#856404' : '#721c24',
  };

  return (
    <div>
      <button onClick={onBack} style={btnBack}>&#8592; Back to products</button>
      {error && <div style={{ padding: 12, background: '#f8d7da', color: '#721c24', borderRadius: 4, marginTop: 8 }}>{error}</div>}
      <div style={{ background: 'white', borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: 24, marginTop: 16, display: 'flex', gap: 32, flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 300px', minWidth: 280 }}>
          <div style={{ height: 320, background: '#f0f0f0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: 12 }}>
            {product.images.length > 0
              ? <img src={product.images[selectedImage]?.url} alt={product.images[selectedImage]?.altText || product.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
              : <span style={{ color: '#ccc', fontSize: 80 }}>&#128247;</span>}
          </div>
          {product.images.length > 1 && (
            <div style={{ display: 'flex', gap: 8 }}>
              {product.images.map((img, idx) => (
                <div key={img.id} onClick={() => setSelectedImage(idx)}
                  style={{ width: 60, height: 60, borderRadius: 4, border: idx === selectedImage ? '2px solid #e94560' : '2px solid #ddd', cursor: 'pointer', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f0f0' }}>
                  <img src={img.url} alt={img.altText} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ flex: '1 1 300px' }}>
          <div style={{ fontSize: 13, color: '#999', marginBottom: 4 }}>{product.category.name}</div>
          <h2 style={{ margin: '0 0 12px', fontSize: 24 }}>{product.name}</h2>
          <div style={{ fontSize: 28, fontWeight: 'bold', color: '#e94560', marginBottom: 16 }}>${product.price.toFixed(2)}</div>
          <div style={{ marginBottom: 16 }}><span style={stockStyle}>{product.stockStatus.replace('_', ' ')}</span></div>
          <p style={{ color: '#555', lineHeight: 1.6, marginBottom: 24 }}>{product.description}</p>
          <button onClick={handleAddToCart} disabled={product.stockStatus === 'OUT_OF_STOCK'}
            style={{ padding: '12px 32px', fontSize: 16, fontWeight: 'bold', background: added ? '#28a745' : product.stockStatus === 'OUT_OF_STOCK' ? '#ccc' : '#e94560', color: 'white', border: 'none', borderRadius: 4, cursor: product.stockStatus === 'OUT_OF_STOCK' ? 'not-allowed' : 'pointer', transition: 'background 0.3s' }}>
            {product.stockStatus === 'OUT_OF_STOCK' ? 'Out of Stock' : added ? 'Added!' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

const btnBack = { padding: '8px 16px', background: 'white', border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer', fontSize: 14 };

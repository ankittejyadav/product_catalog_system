import React, { useState, useEffect } from 'react';
import { getCategories, createCategory, createProduct, updateProduct, getAdminProduct } from '../../services/api';

export default function ProductForm({ productId, onSave, onCancel }) {
  const isEdit = !!productId;
  const [categories, setCategories] = useState([]);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', description: '', price: '', categoryId: '',
    images: [{ url: '', altText: '' }],
    initialStock: 0,
  });

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
    if (isEdit) {
      getAdminProduct(productId).then((p) => {
        setForm({
          name: p.name,
          description: p.description,
          price: p.price,
          categoryId: p.category.id,
          images: p.images.length > 0 ? p.images.map((i) => ({ id: i.id, url: i.url, altText: i.altText, sortOrder: i.sortOrder })) : [{ url: '', altText: '' }],
          initialStock: p.stockQuantity,
        });
      }).catch(() => setError('Failed to load product'));
    }
  }, [productId, isEdit]);

  const handleChange = (field, value) => setForm({ ...form, [field]: value });

  const handleImageChange = (index, field, value) => {
    const imgs = [...form.images];
    imgs[index] = { ...imgs[index], [field]: value };
    setForm({ ...form, images: imgs });
  };

  const addImage = () => setForm({ ...form, images: [...form.images, { url: '', altText: '' }] });

  const removeImage = (index) => {
    const imgs = form.images.filter((_, i) => i !== index);
    setForm({ ...form, images: imgs.length > 0 ? imgs : [{ url: '', altText: '' }] });
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    const cat = await createCategory({ name: newCategoryName.trim() });
    setCategories([...categories, cat]);
    setForm({ ...form, categoryId: cat.id });
    setNewCategoryName('');
    setShowNewCategory(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const images = form.images.filter((i) => i.url.trim());
    const payload = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      categoryId: form.categoryId,
      images,
      initialStock: parseInt(form.initialStock) || 0,
    };

    try {
      if (isEdit) {
        await updateProduct(productId, payload);
      } else {
        await createProduct(payload);
      }
      onSave();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2>{isEdit ? 'Edit Product' : 'New Product'}</h2>
      {error && <div style={errorStyle}>{error}</div>}
      <form onSubmit={handleSubmit} style={{ background: 'white', padding: 24, borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={fieldGroup}>
          <label style={label}>Name *</label>
          <input style={input} value={form.name} onChange={(e) => handleChange('name', e.target.value)} required />
        </div>

        <div style={fieldGroup}>
          <label style={label}>Description *</label>
          <textarea style={{ ...input, minHeight: 80 }} value={form.description} onChange={(e) => handleChange('description', e.target.value)} required />
        </div>

        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ ...fieldGroup, flex: 1 }}>
            <label style={label}>Price *</label>
            <input style={input} type="number" step="0.01" min="0.01" value={form.price} onChange={(e) => handleChange('price', e.target.value)} required />
          </div>
          {!isEdit && (
            <div style={{ ...fieldGroup, flex: 1 }}>
              <label style={label}>Initial Stock</label>
              <input style={input} type="number" min="0" value={form.initialStock} onChange={(e) => handleChange('initialStock', e.target.value)} />
            </div>
          )}
        </div>

        <div style={fieldGroup}>
          <label style={label}>Category *</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <select style={{ ...input, flex: 1 }} value={form.categoryId} onChange={(e) => handleChange('categoryId', e.target.value)} required>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button type="button" onClick={() => setShowNewCategory(!showNewCategory)} style={btnSecondary}>+ New</button>
          </div>
          {showNewCategory && (
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input style={{ ...input, flex: 1 }} placeholder="Category name" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} />
              <button type="button" onClick={handleCreateCategory} style={btnSecondary}>Create</button>
            </div>
          )}
        </div>

        <div style={fieldGroup}>
          <label style={label}>Images</label>
          {form.images.map((img, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input style={{ ...input, flex: 2 }} placeholder="Image URL" value={img.url} onChange={(e) => handleImageChange(idx, 'url', e.target.value)} />
              <input style={{ ...input, flex: 1 }} placeholder="Alt text" value={img.altText} onChange={(e) => handleImageChange(idx, 'altText', e.target.value)} />
              <button type="button" onClick={() => removeImage(idx)} style={{ ...btnSecondary, color: '#dc3545' }}>X</button>
            </div>
          ))}
          <button type="button" onClick={addImage} style={btnSecondary}>+ Add Image</button>
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
          <button type="submit" disabled={saving} style={btnPrimary}>{saving ? 'Saving...' : (isEdit ? 'Update Product' : 'Create Product')}</button>
          <button type="button" onClick={onCancel} style={btnSecondary}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

const fieldGroup = { marginBottom: 16 };
const label = { display: 'block', marginBottom: 4, fontSize: 14, fontWeight: 600, color: '#333' };
const input = { width: '100%', padding: '8px 12px', border: '1px solid #ddd', borderRadius: 4, fontSize: 14, boxSizing: 'border-box' };
const btnPrimary = { padding: '10px 24px', background: '#e94560', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14, fontWeight: 'bold' };
const btnSecondary = { padding: '8px 16px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer', fontSize: 14 };
const errorStyle = { padding: 12, background: '#f8d7da', color: '#721c24', borderRadius: 4, marginBottom: 16 };

import { useState } from 'react';
import { createProduct } from '../../services/productService';
import toast from 'react-hot-toast';

const CATEGORIES = ['Books', 'Electronics', 'Stationery', 'Clothing', 'Sports', 'Furniture', 'Other'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

const ProductForm = ({ onSuccess }) => {
  const [form, setForm] = useState({ title: '', description: '', price: '', category: '', condition: '' });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.price || !form.category || !form.condition)
      return toast.error('Please fill all required fields');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      images.forEach(img => fd.append('images', img));
      await createProduct(fd);
      toast.success('Listing created successfully!');
      setForm({ title: '', description: '', price: '', category: '', condition: '' });
      setImages([]);
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing');
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Title *</label>
        <input name="title" className="input" placeholder="What are you selling?" value={form.title} onChange={handleChange} required />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea name="description" rows={3} className="input resize-none" placeholder="Describe your item..."
          value={form.description} onChange={handleChange} />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <label className="label">Price (₹) *</label>
          <input name="price" type="number" min="0" className="input" placeholder="0"
            value={form.price} onChange={handleChange} required />
        </div>
        <div>
          <label className="label">Category *</label>
          <select name="category" className="input" value={form.category} onChange={handleChange} required>
            <option value="">Select</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Condition *</label>
          <select name="condition" className="input" value={form.condition} onChange={handleChange} required>
            <option value="">Select</option>
            {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Images (max 5)</label>
        <input type="file" accept="image/*" multiple onChange={e => setImages([...e.target.files])}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer" />
        {images.length > 0 && <p className="text-xs text-gray-500 mt-1">{images.length} file(s) selected</p>}
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading ? 'Posting...' : '✨ Post Listing'}
      </button>
    </form>
  );
};

export default ProductForm;
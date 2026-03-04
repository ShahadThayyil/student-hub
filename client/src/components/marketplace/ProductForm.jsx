import { useState, useEffect } from 'react';
import { createProduct, updateProduct } from '../../services/productService'; // Added updateProduct
import toast from 'react-hot-toast';

const CATEGORIES = ['Books', 'Electronics', 'Stationery', 'Clothing', 'Sports', 'Furniture', 'Other'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

const ProductForm = ({ onSuccess, initialData }) => {
  // Initialize form with initialData if editing, otherwise empty strings
  const [form, setForm] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    price: initialData?.price || '',
    category: initialData?.category || '',
    condition: initialData?.condition || ''
  });
  
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const isEditing = !!initialData?._id;

  // Sync form state if initialData changes (e.g., switching items while modal is open)
  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        description: initialData.description || '',
        price: initialData.price || '',
        category: initialData.category || '',
        condition: initialData.condition || ''
      });
    }
  }, [initialData]);

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.title || !form.price || !form.category || !form.condition) {
      return toast.error('Please fill all required fields');
    }

    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      
      // Only append images if new ones are selected
      if (images.length > 0) {
        images.forEach(img => fd.append('images', img));
      }

      if (isEditing) {
        // UPDATE Logic
        await updateProduct(initialData._id, fd);
        toast.success('Listing updated successfully!');
      } else {
        // CREATE Logic
        await createProduct(fd);
        toast.success('Listing created successfully!');
      }

      // Reset form only if creating a new listing
      if (!isEditing) {
        setForm({ title: '', description: '', price: '', category: '', condition: '' });
        setImages([]);
      }
      
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} listing`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">
        {isEditing ? 'Editing Existing Product' : 'New Product Details'}
      </div>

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
        <label className="label">
          {isEditing ? 'Replace Images (optional)' : 'Images *'}
        </label>
        <input type="file" accept="image/*" multiple onChange={e => setImages([...e.target.files])}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer" />
        {images.length > 0 ? (
          <p className="text-xs text-primary-600 mt-1 font-medium">{images.length} new file(s) selected</p>
        ) : isEditing && (
          <p className="text-xs text-gray-400 mt-1 italic">Keep empty to retain existing images</p>
        )}
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full py-3 shadow-lg shadow-primary-500/20">
        {loading ? (isEditing ? 'Saving...' : 'Posting...') : (isEditing ? '💾 Update Listing' : '✨ Post Listing')}
      </button>
    </form>
  );
};

export default ProductForm;
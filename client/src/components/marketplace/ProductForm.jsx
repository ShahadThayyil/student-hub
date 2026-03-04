import { useState, useEffect } from 'react';
import { createProduct, updateProduct } from '../../services/productService';
import toast from 'react-hot-toast';
import { 
  HiOutlineTag, 
  HiOutlineCurrencyRupee, 
  HiOutlinePhotograph, 
  HiOutlineInbox, 
  HiOutlineSparkles 
} from 'react-icons/hi';

const CATEGORIES = ['Books', 'Electronics', 'Stationery', 'Clothing', 'Sports', 'Furniture', 'Other'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

const ProductForm = ({ onSuccess, initialData }) => {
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
      if (images.length > 0) {
        images.forEach(img => fd.append('images', img));
      }

      if (isEditing) {
        await updateProduct(initialData._id, fd);
        toast.success('Listing updated successfully!');
      } else {
        await createProduct(fd);
        toast.success('Listing created successfully!');
      }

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
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* --- HEADER BADGE --- */}
      <div className="flex items-center gap-2 px-3 py-1 bg-primary-50 border border-primary-100 rounded-full w-fit">
        <span className="w-2 h-2 rounded-full bg-primary-600 animate-pulse" />
        <span className="text-[10px] font-black uppercase tracking-widest text-primary-700">
          {isEditing ? 'Editing Existing Product' : 'New Product Details'}
        </span>
      </div>

      <div className="space-y-4">
        {/* Title Field */}
        <div className="relative group">
          <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-1">
            <HiOutlineInbox className="text-sm" /> Title *
          </label>
          <input 
            name="title" 
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-medium text-sm" 
            placeholder="What are you selling?" 
            value={form.title} 
            onChange={handleChange} 
            required 
          />
        </div>

        {/* Description Field */}
        <div className="relative group">
          <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-1">
            <HiOutlineTag className="text-sm" /> Description
          </label>
          <textarea 
            name="description" 
            rows={3} 
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-medium text-sm resize-none" 
            placeholder="Describe your item..."
            value={form.description} 
            onChange={handleChange} 
          />
        </div>

        {/* Responsive Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">
              <HiOutlineCurrencyRupee /> Price (₹) *
            </label>
            <input 
              name="price" 
              type="number" 
              min="0" 
              className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500/20 outline-none text-sm font-bold" 
              placeholder="0"
              value={form.price} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">
              Category *
            </label>
            <select 
              name="category" 
              className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500/20 outline-none text-sm font-bold appearance-none cursor-pointer" 
              value={form.category} 
              onChange={handleChange} 
              required
            >
              <option value="">Select</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">
              Condition *
            </label>
            <select 
              name="condition" 
              className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500/20 outline-none text-sm font-bold appearance-none cursor-pointer" 
              value={form.condition} 
              onChange={handleChange} 
              required
            >
              <option value="">Select</option>
              {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Image Upload Island */}
        <div className="p-5 bg-gray-50/50 border-2 border-dashed border-gray-200 rounded-[32px] hover:bg-primary-50 hover:border-primary-200 transition-all duration-300">
          <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3 cursor-pointer">
            <HiOutlinePhotograph className="text-lg" />
            {isEditing ? 'Replace Images (optional)' : 'Images *'}
          </label>
          <input 
            type="file" 
            accept="image/*" 
            multiple 
            onChange={e => setImages([...e.target.files])}
            className="block w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-primary-600 file:text-white hover:file:bg-primary-700 cursor-pointer transition-all" 
          />
          {images.length > 0 ? (
            <p className="text-[10px] font-bold text-primary-600 mt-2 uppercase tracking-tighter">
              {images.length} new files selected
            </p>
          ) : isEditing && (
            <p className="text-[10px] text-gray-400 mt-2 italic px-1">Keep empty to retain existing images</p>
          )}
        </div>
      </div>

      {/* --- SUBMIT BUTTON --- */}
      <button 
        type="submit" 
        disabled={loading} 
        className={`w-full py-5 bg-primary-600 text-white rounded-[24px] font-black text-xs uppercase tracking-widest shadow-xl shadow-primary-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary-700 hover:-translate-y-1'}`}
      >
        {loading ? (
          'Processing...'
        ) : (
          <>{isEditing ? '💾 Update Listing' : '✨ Post Listing'} <HiOutlineSparkles /></>
        )}
      </button>
    </form>
  );
};

export default ProductForm;
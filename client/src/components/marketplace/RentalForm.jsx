import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  HiOutlineCube, 
  HiOutlineCurrencyRupee, 
  HiOutlineCalendar, 
  HiOutlinePhotograph,
  HiOutlineTag,
  HiOutlineShieldCheck
} from 'react-icons/hi';

const RentalForm = ({ onSuccess, initialData }) => {
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);
  
  const isEditing = !!initialData?._id;
  const categories = ['Electronics', 'Books', 'Sports Equipment', 'Clothing', 'Tools', 'Other'];

  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    pricePerDay: initialData?.pricePerDay || initialData?.price || '',
    depositAmount: initialData?.depositAmount || 0,
    category: initialData?.category || 'Electronics',
    availableFrom: initialData?.availableFrom ? new Date(initialData.availableFrom).toISOString().split('T')[0] : '',
    availableTo: initialData?.availableTo ? new Date(initialData.availableTo).toISOString().split('T')[0] : ''
  });

  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        pricePerDay: initialData.pricePerDay || initialData.price || '',
        depositAmount: initialData.depositAmount || 0,
        category: initialData.category || 'Electronics',
        availableFrom: initialData.availableFrom ? new Date(initialData.availableFrom).toISOString().split('T')[0] : '',
        availableTo: initialData.availableTo ? new Date(initialData.availableTo).toISOString().split('T')[0] : ''
      });
    }
  }, [initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('pricePerDay', Number(formData.pricePerDay));
      data.append('depositAmount', Number(formData.depositAmount));
      data.append('availableFrom', formData.availableFrom);
      data.append('availableTo', formData.availableTo);

      if (files.length > 0) {
        files.forEach(file => data.append('images', file));
      }

      if (isEditing) {
        await api.put(`/rentals/${initialData._id}`, data);
        toast.success('Rental listing updated!');
      } else {
        await api.post('/rentals', data);
        toast.success('Item listed for rent!');
      }
      
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${isEditing ? 'update' : 'list'} item`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[80vh] overflow-y-auto px-1 scrollbar-hide">
      {/* --- HEADER PROTOCOL BADGE --- */}
      <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full w-fit">
        <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">
          {isEditing ? `Syncing: ${formData.title}` : 'New Rental Protocol'}
        </span>
      </div>

      <div className="space-y-5">
        {/* Item Name */}
        <div className="group">
          <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-1">
            <HiOutlineCube className="text-sm" /> Item Designation
          </label>
          <input 
            type="text" required
            value={formData.title}
            placeholder="e.g. DSLR Camera, Drafter"
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-medium text-sm" 
            onChange={(e) => setFormData({...formData, title: e.target.value})}
          />
        </div>

        {/* Description */}
        <div className="group">
          <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-1">
            <HiOutlineTag className="text-sm" /> Rental Terms & Intel
          </label>
          <textarea 
            required
            value={formData.description}
            placeholder="Condition, return rules, and rental terms..."
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-medium text-sm resize-none" 
            rows="3"
            onChange={(e) => setFormData({...formData, description: e.target.value})}
          />
        </div>

        {/* Category & Pricing Island */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-[24px] border border-gray-100">
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-1">Category</label>
            <select 
              value={formData.category}
              className="w-full bg-white p-2 rounded-xl border border-gray-200 text-sm font-bold focus:ring-2 focus:ring-emerald-500/20 outline-none cursor-pointer"
              onChange={(e) => setFormData({...formData, category: e.target.value})}
            >
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <div className="p-4 bg-gray-50 rounded-[24px] border border-gray-100">
            <label className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-1">
              <HiOutlineCurrencyRupee /> Rent / Day
            </label>
            <input 
              type="number" required
              value={formData.pricePerDay}
              className="w-full bg-white p-2 rounded-xl border border-gray-200 text-sm font-bold focus:ring-2 focus:ring-emerald-500/20 outline-none" 
              placeholder="0"
              onChange={(e) => setFormData({...formData, pricePerDay: e.target.value})}
            />
          </div>
        </div>

        {/* Availability Timeline Island */}
        <div className="p-5 bg-gray-50 rounded-[32px] border border-gray-100">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4 px-1">
             <HiOutlineCalendar className="text-sm" /> Availability Timeline
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-emerald-600 uppercase ml-1">From</label>
              <input 
                type="date" required
                value={formData.availableFrom}
                className="w-full p-2 bg-white rounded-xl border border-gray-100 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500/20" 
                onChange={(e) => setFormData({...formData, availableFrom: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-emerald-600 uppercase ml-1">To</label>
              <input 
                type="date" required
                value={formData.availableTo}
                className="w-full p-2 bg-white rounded-xl border border-gray-100 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500/20" 
                onChange={(e) => setFormData({...formData, availableTo: e.target.value})}
              />
            </div>
          </div>
        </div>

        {/* Visual Media Upload */}
        <div className="p-5 bg-emerald-50/30 border-2 border-dashed border-emerald-100 rounded-[32px] transition-all hover:bg-emerald-50">
          <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-700 mb-3 cursor-pointer">
            <HiOutlinePhotograph className="text-lg" />
            {isEditing ? 'Replace Media Assets (Optional)' : 'Visual Assets (Max 5)'}
          </label>
          <input 
            type="file" multiple accept="image/*"
            className="w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 cursor-pointer transition-all"
            onChange={(e) => setFiles(Array.from(e.target.files))}
          />
          {isEditing && !files.length && (
            <p className="text-[9px] text-emerald-600/60 mt-2 italic px-1 font-medium tracking-tight">Existing item intelligence will be preserved.</p>
          )}
        </div>
      </div>

      {/* --- ACTION BUTTON --- */}
      <button 
        type="submit" 
        disabled={loading}
        className={`w-full py-5 bg-emerald-600 text-white rounded-[24px] font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-emerald-700 hover:-translate-y-1'}`}
      >
        {loading ? (
          'Processing Protocol...'
        ) : (
          <>{isEditing ? ' Update Rental' : ' Publish for Rent'} <HiOutlineShieldCheck /></>
        )}
      </button>
    </form>
  );
};

export default RentalForm;
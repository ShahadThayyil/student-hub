import React, { useState, useEffect } from 'react';
import api from '../../services/api'; 
import toast from 'react-hot-toast';
import { 
  HiOutlineLightningBolt, 
  HiOutlineCurrencyRupee, 
  HiOutlinePhotograph, 
  HiOutlineBriefcase, 
  HiOutlineTag,
  HiOutlineSparkles
} from 'react-icons/hi';

const GigForm = ({ onSuccess, initialData }) => {
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);
  
  const isEditing = !!initialData?._id;
  const categories = ['Tutoring', 'Assignment Help', 'Report Writing', 'Technical Support', 'Graphic Design', 'Photography', 'Music', 'Other'];

  const [formData, setFormData] = useState({
    skillTitle: initialData?.skillTitle || initialData?.title || '',
    description: initialData?.description || '',
    category: initialData?.category || 'Tutoring',
    price: initialData?.price || '',
    experience: initialData?.experience || '',
  });

  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setFormData({
        skillTitle: initialData.skillTitle || initialData.title || '',
        description: initialData.description || '',
        category: initialData.category || 'Tutoring',
        price: initialData.price || '',
        experience: initialData.experience || '',
      });
    }
  }, [initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      const data = new FormData();
      data.append('skillTitle', formData.skillTitle);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('price', formData.price);
      data.append('experience', formData.experience);
      
      if (files.length > 0) {
        files.forEach(file => data.append('portfolio', file));
      }

      if (isEditing) {
        await api.put(`/gigs/${initialData._id}`, data);
        toast.success('Service updated successfully!');
      } else {
        await api.post('/gigs', data);
        toast.success('Service posted to hub!');
      }
      
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${isEditing ? 'update' : 'post'} gig`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[80vh] overflow-y-auto px-1 scrollbar-hide">
      {/* Header Protocol Badge */}
      <div className="flex items-center gap-2 px-3 py-1 bg-violet-50 border border-violet-100 rounded-full w-fit">
        <span className="w-2 h-2 rounded-full bg-violet-600 animate-pulse" />
        <span className="text-[10px] font-black uppercase tracking-widest text-violet-700">
          {isEditing ? 'Syncing Service Data' : 'New Service Protocol'}
        </span>
      </div>

      <div className="space-y-5">
        {/* Skill Title */}
        <div className="group">
          <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-1">
            <HiOutlineLightningBolt className="text-sm" /> Skill Designation
          </label>
          <input 
            type="text" required
            value={formData.skillTitle}
            placeholder="e.g. Full Stack Development"
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 outline-none transition-all font-medium text-sm" 
            onChange={(e) => setFormData({...formData, skillTitle: e.target.value})}
          />
        </div>

        {/* Description Island */}
        <div className="group">
          <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-1">
            <HiOutlineTag className="text-sm" /> Service intelligence
          </label>
          <textarea 
            required
            value={formData.description}
            placeholder="Briefly explain what you offer and your methodology..."
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 outline-none transition-all font-medium text-sm resize-none" 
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
              className="w-full bg-white p-2 rounded-xl border border-gray-200 text-sm font-bold focus:ring-2 focus:ring-violet-500/20 outline-none cursor-pointer"
              onChange={(e) => setFormData({...formData, category: e.target.value})}
            >
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <div className="p-4 bg-gray-50 rounded-[24px] border border-gray-100">
            <label className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-1">
              <HiOutlineCurrencyRupee /> Starting Value (₹)
            </label>
            <input 
              type="number" required
              value={formData.price}
              className="w-full bg-white p-2 rounded-xl border border-gray-200 text-sm font-bold focus:ring-2 focus:ring-violet-500/20 outline-none" 
              placeholder="0"
              onChange={(e) => setFormData({...formData, price: e.target.value})}
            />
          </div>
        </div>

        {/* Experience Details */}
        <div className="group">
          <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-1">
            <HiOutlineBriefcase className="text-sm" /> Professional Record / Details
          </label>
          <textarea 
            value={formData.experience}
            placeholder="List your previous projects, certifications, or specific tools you use..."
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 outline-none transition-all font-medium text-sm resize-none" 
            rows="3"
            onChange={(e) => setFormData({...formData, experience: e.target.value})}
          />
        </div>

        {/* Portfolio Assets Upload */}
        <div className="p-5 bg-violet-50/30 border-2 border-dashed border-violet-100 rounded-[32px] transition-all hover:bg-violet-50">
          <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-violet-700 mb-3 cursor-pointer">
            <HiOutlinePhotograph className="text-lg" />
            {isEditing ? 'Replace Proof of Work (Optional)' : 'Visual Portfolio (Max 5)'}
          </label>
          <input 
            type="file" multiple accept="image/*"
            className="w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-violet-600 file:text-white hover:file:bg-violet-700 cursor-pointer transition-all"
            onChange={(e) => setFiles(Array.from(e.target.files))}
          />
          {isEditing && !files.length && (
            <p className="text-[9px] text-violet-600/60 mt-2 italic px-1 font-medium tracking-tight">Existing portfolio intelligence will be preserved.</p>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <button 
        type="submit" 
        disabled={loading}
        className={`w-full py-5 bg-violet-600 text-white rounded-[24px] font-black text-sm uppercase tracking-widest shadow-xl shadow-violet-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-violet-700 hover:-translate-y-1'}`}
      >
        {loading ? (
          'Syncing Protocol...'
        ) : (
          <>{isEditing ? '💾 Update Intelligence' : '🚀 Publish Service'} <HiOutlineSparkles /></>
        )}
      </button>
    </form>
  );
};

export default GigForm;
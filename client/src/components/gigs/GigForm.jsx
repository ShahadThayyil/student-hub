import React, { useState, useEffect } from 'react';
import api from '../../services/api'; // Using correct relative path to your custom api service
import toast from 'react-hot-toast';

const GigForm = ({ onSuccess, initialData }) => {
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);
  
  const isEditing = !!initialData?._id;
  const categories = ['Tutoring', 'Assignment Help', 'Report Writing', 'Technical Support', 'Graphic Design', 'Photography', 'Music', 'Other'];

  // Initialize state with fallbacks for both mapped 'title' and schema 'skillTitle'
  const [formData, setFormData] = useState({
    skillTitle: initialData?.skillTitle || initialData?.title || '',
    description: initialData?.description || '',
    category: initialData?.category || 'Tutoring',
    price: initialData?.price || '',
    experience: initialData?.experience || '',
  });

  // Sync state if initialData changes (e.g., when the edit modal opens)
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
    setLoading(true);

    try {
      const data = new FormData();
      // Append text fields
      data.append('skillTitle', formData.skillTitle);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('price', formData.price);
      data.append('experience', formData.experience);
      
      // Append portfolio files only if new ones are selected
      if (files.length > 0) {
        files.forEach(file => {
          data.append('portfolio', file);
        });
      }

      if (isEditing) {
        // UPDATE: Matches your backend router.put('/:id', ...)
        await api.put(`/gigs/${initialData._id}`, data);
        toast.success('Gig updated successfully!');
      } else {
        // CREATE: Matches your backend router.post('/', ...)
        await api.post('/gigs', data);
        toast.success('Gig posted successfully!');
      }
      
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${isEditing ? 'update' : 'post'} gig`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-2">
        {isEditing ? `Editing Service: ${formData.skillTitle}` : 'Offer a New Service'}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 dark:text-gray-200">Skill Title</label>
        <input 
          type="text" required
          value={formData.skillTitle}
          className="w-full p-2 border rounded bg-transparent dark:border-gray-700 dark:text-white" 
          placeholder="e.g. React Development"
          onChange={(e) => setFormData({...formData, skillTitle: e.target.value})}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 dark:text-gray-200">Description</label>
        <textarea 
          required
          value={formData.description}
          className="w-full p-2 border rounded bg-transparent dark:border-gray-700 dark:text-white" 
          rows="2"
          onChange={(e) => setFormData({...formData, description: e.target.value})}
        ></textarea>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-200">Category</label>
          <select 
            value={formData.category}
            className="w-full p-2 border rounded bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            onChange={(e) => setFormData({...formData, category: e.target.value})}
          >
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-200">Price (₹)</label>
          <input 
            type="number" required
            value={formData.price}
            className="w-full p-2 border rounded bg-transparent dark:border-gray-700 dark:text-white" 
            onChange={(e) => setFormData({...formData, price: e.target.value})}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 dark:text-gray-200">Experience / Details</label>
        <textarea 
          value={formData.experience}
          className="w-full p-2 border rounded bg-transparent dark:border-gray-700 dark:text-white" 
          rows="2"
          onChange={(e) => setFormData({...formData, experience: e.target.value})}
        ></textarea>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 dark:text-gray-200">
          {isEditing ? 'Replace Portfolio Images (Optional)' : 'Portfolio Images (Max 5)'}
        </label>
        <input 
          type="file" multiple accept="image/*"
          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
          onChange={(e) => setFiles(Array.from(e.target.files))}
        />
        {isEditing && !files.length && (
          <p className="text-[10px] text-gray-400 mt-1 italic">Existing portfolio will be kept if no new files are selected.</p>
        )}
      </div>

      <button 
        type="submit" 
        disabled={loading}
        className={`w-full bg-blue-600 text-white py-2 rounded font-bold transition ${loading ? 'opacity-50' : 'hover:bg-blue-700 shadow-lg shadow-blue-500/20'}`}
      >
        {loading ? 'Processing...' : isEditing ? '💾 Update Service' : 'Post Service'}
      </button>
    </form>
  );
};

export default GigForm;
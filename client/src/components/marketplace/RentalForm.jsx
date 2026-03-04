import React, { useState, useEffect } from 'react';
import api from '../../services/api'; // Using your custom api service
import toast from 'react-hot-toast';

const RentalForm = ({ onSuccess, initialData }) => {
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);
  
  const isEditing = !!initialData?._id;
  const categories = ['Electronics', 'Books', 'Sports Equipment', 'Clothing', 'Tools', 'Other'];

  // Initialize state with fallbacks for both mapped 'price' and schema 'pricePerDay'
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    pricePerDay: initialData?.pricePerDay || initialData?.price || '',
    depositAmount: initialData?.depositAmount || 0,
    category: initialData?.category || 'Electronics',
    availableFrom: initialData?.availableFrom ? new Date(initialData.availableFrom).toISOString().split('T')[0] : '',
    availableTo: initialData?.availableTo ? new Date(initialData.availableTo).toISOString().split('T')[0] : ''
  });

  // Sync state if initialData changes while modal is open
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
    setLoading(true);

    try {
      const data = new FormData();
      
      // Explicitly append fields to ensure data types match schema expectations
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('pricePerDay', Number(formData.pricePerDay));
      data.append('depositAmount', Number(formData.depositAmount));
      data.append('availableFrom', formData.availableFrom);
      data.append('availableTo', formData.availableTo);

      // Append new images only if they were selected
      if (files.length > 0) {
        files.forEach(file => {
          data.append('images', file);
        });
      }

      if (isEditing) {
        // UPDATE: Matches router.put('/:id', ...) in your routes
        await api.put(`/rentals/${initialData._id}`, data);
        toast.success('Rental listing updated successfully!');
      } else {
        // CREATE: Matches router.post('/', ...) in your routes
        await api.post('/rentals', data);
        toast.success('Item listed for rent successfully!');
      }
      
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${isEditing ? 'update' : 'list'} item`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 animate-in fade-in duration-500">
      <div className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2">
        {isEditing ? `Editing: ${initialData.title}` : 'New Rental Listing'}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 dark:text-gray-200">Item Name</label>
        <input 
          type="text" required
          value={formData.title}
          placeholder="e.g. DSLR Camera, Engineering Graphics Set"
          className="w-full p-2 border rounded bg-transparent dark:border-gray-700 dark:text-white" 
          onChange={(e) => setFormData({...formData, title: e.target.value})}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 dark:text-gray-200">Description</label>
        <textarea 
          required
          value={formData.description}
          placeholder="Mention condition, rental terms, etc."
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
          <label className="block text-sm font-medium mb-1 dark:text-gray-200">Rent per Day (₹)</label>
          <input 
            type="number" required
            value={formData.pricePerDay}
            className="w-full p-2 border rounded bg-transparent dark:border-gray-700 dark:text-white" 
            onChange={(e) => setFormData({...formData, pricePerDay: e.target.value})}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-200">Available From</label>
          <input 
            type="date" required
            value={formData.availableFrom}
            className="w-full p-2 border rounded bg-transparent dark:border-gray-700 dark:text-white" 
            onChange={(e) => setFormData({...formData, availableFrom: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-200">Available To</label>
          <input 
            type="date" required
            value={formData.availableTo}
            className="w-full p-2 border rounded bg-transparent dark:border-gray-700 dark:text-white" 
            onChange={(e) => setFormData({...formData, availableTo: e.target.value})}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 dark:text-gray-200">
          {isEditing ? 'Replace Images (Optional)' : 'Item Images (Max 5)'}
        </label>
        <input 
          type="file" multiple accept="image/*"
          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
          onChange={(e) => setFiles(Array.from(e.target.files))}
        />
        {isEditing && !files.length && (
          <p className="text-[10px] text-gray-400 mt-1 italic">Existing images will be kept if no new files are selected.</p>
        )}
      </div>

      <button 
        type="submit" 
        disabled={loading}
        className={`w-full bg-emerald-600 text-white py-2 rounded font-bold transition-all shadow-lg ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-emerald-700'}`}
      >
        {loading ? 'Processing...' : isEditing ? '💾 Update Rental' : '✨ List for Rent'}
      </button>
    </form>
  );
};

export default RentalForm;
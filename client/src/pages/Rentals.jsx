import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom'; // Import Link
import api from '../services/api';
import Loader from '../components/common/Loader';
import { staggerCards } from '../animations/gsap';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CATEGORIES = ['All', 'Electronics', 'Books', 'Sports Equipment', 'Clothing', 'Tools', 'Other'];

const RentalCard = ({ rental, onRequest }) => {
  const { user } = useAuth();
  const isOwner = user?._id === rental.owner?._id || user?._id === rental.owner;

  return (
    <div className="card hover:shadow-md transition-all duration-300 group">
      {/* Wrapped Image and Title in Link to move to Detail Page */}
      <Link to={`/rentals/${rental._id}`}>
        <div className="relative h-44 bg-gray-100 dark:bg-gray-700 overflow-hidden">
          <img 
            src={rental.images?.[0] || 'https://placehold.co/400x300/e2e8f0/94a3b8?text=No+Image'}
            alt={rental.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
          />
          <span className={`absolute top-3 left-3 badge ${rental.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {rental.isAvailable ? 'Available' : 'Rented'}
          </span>
        </div>
      </Link>

      <div className="p-4">
        <Link to={`/rentals/${rental._id}`}>
          <h3 className="font-semibold text-gray-900 dark:text-white truncate mb-1 hover:text-primary-600 transition-colors">
            {rental.title}
          </h3>
        </Link>
        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{rental.description}</p>
        
        <div className="flex items-center gap-3 mb-3">
          <div>
            <span className="text-lg font-bold text-primary-600 dark:text-primary-400">₹{rental.pricePerDay}</span>
            <span className="text-xs text-gray-500"> /day</span>
          </div>
          {rental.pricePerWeek && (
            <div>
              <span className="text-sm font-semibold text-secondary-600 dark:text-secondary-400">₹{rental.pricePerWeek}</span>
              <span className="text-xs text-gray-500"> /week</span>
            </div>
          )}
        </div>

        {rental.depositAmount > 0 && <p className="text-xs text-amber-600 mb-3">🔒 Deposit: ₹{rental.depositAmount}</p>}
        
        <div className="flex items-center gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
          <img 
            src={rental.owner?.profileImage || `https://ui-avatars.com/api/?name=${rental.owner?.name}&background=3b82f6&color=fff&size=32`}
            className="w-6 h-6 rounded-full object-cover" 
            alt={rental.owner?.name} 
          />
          <span className="text-xs text-gray-500 flex-1 truncate">{rental.owner?.name}</span>
          
          {!isOwner && rental.isAvailable && (
            <button 
              onClick={(e) => {
                e.preventDefault(); // Prevent triggering the Link if the button is clicked
                onRequest(rental);
              }} 
              className="text-xs btn-primary py-1.5 px-3"
            >
              Request
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const RentalRequestModal = ({ rental, onClose, onSubmit }) => {
  const [form, setForm] = useState({ fromDate: '', toDate: '' });
  const days = form.fromDate && form.toDate
    ? Math.max(1, Math.ceil((new Date(form.toDate) - new Date(form.fromDate)) / (1000 * 60 * 60 * 24))) : 0;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="card p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Request Rental</h3>
        <p className="text-sm text-gray-500 mb-4">{rental?.title}</p>
        <div className="space-y-4">
          <div>
            <label className="label font-medium text-sm">From Date</label>
            <input type="date" className="input" min={new Date().toISOString().split('T')[0]}
              value={form.fromDate} onChange={e => setForm(p => ({ ...p, fromDate: e.target.value }))} />
          </div>
          <div>
            <label className="label font-medium text-sm">To Date</label>
            <input type="date" className="input" min={form.fromDate || new Date().toISOString().split('T')[0]}
              value={form.toDate} onChange={e => setForm(p => ({ ...p, toDate: e.target.value }))} />
          </div>
          {days > 0 && (
            <div className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Duration</span>
                <span className="font-semibold">{days} day(s)</span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-gray-500">Total Cost</span>
                <span className="font-bold text-primary-600">₹{days * (rental?.pricePerDay || 0)}</span>
              </div>
              {rental?.depositAmount > 0 && (
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-500">Deposit</span>
                  <span className="font-semibold text-amber-600">₹{rental.depositAmount}</span>
                </div>
              )}
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button 
              onClick={() => onSubmit(rental._id, form)} 
              disabled={!form.fromDate || !form.toDate} 
              className="btn-primary flex-1 disabled:opacity-50"
            >
              Send Request
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AddRentalModal = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState({ title: '', description: '', pricePerDay: '', pricePerWeek: '', depositAmount: '', category: '' });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
      images.forEach(img => fd.append('images', img));
      await api.post('/rentals', fd);
      toast.success('Rental listing created!');
      onSuccess();
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Failed to create rental'); 
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">List Item for Rent</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label font-medium">Title *</label><input className="input" required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} /></div>
          <div><label className="label font-medium">Description *</label><textarea rows={3} className="input resize-none" required value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} /></div>
          <div>
            <label className="label font-medium">Category</label>
            <select className="input" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
              <option value="">Select Category</option>
              {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label font-medium">Price/Day (₹) *</label><input type="number" min="0" className="input" required value={form.pricePerDay} onChange={e => setForm(p => ({ ...p, pricePerDay: e.target.value }))} /></div>
            <div><label className="label font-medium">Price/Week (₹)</label><input type="number" min="0" className="input" value={form.pricePerWeek} onChange={e => setForm(p => ({ ...p, pricePerWeek: e.target.value }))} /></div>
            <div><label className="label font-medium">Deposit (₹)</label><input type="number" min="0" className="input" value={form.depositAmount} onChange={e => setForm(p => ({ ...p, depositAmount: e.target.value }))} /></div>
          </div>
          <div>
            <label className="label font-medium">Images</label>
            <input type="file" accept="image/*" multiple onChange={e => setImages([...e.target.files])}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">{loading ? 'Listing...' : 'Create Listing'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Rentals = () => {
  const { isAuthenticated } = useAuth();
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedRental, setSelectedRental] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const gridRef = useRef();

  const fetchRentals = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (activeCategory !== 'All') params.category = activeCategory;
      const { data } = await api.get('/rentals', { params });
      setRentals(data.rentals);
      setTotalPages(data.pages);
    } catch { toast.error('Failed to load rentals'); }
    setLoading(false);
  };

  useEffect(() => { fetchRentals(); }, [activeCategory, page]);
  
  useEffect(() => { 
    if (!loading && rentals.length > 0 && gridRef.current) staggerCards(gridRef.current.children); 
  }, [loading, rentals]);

  const handleRequest = async (rentalId, form) => {
    if (!isAuthenticated) { toast.error('Please login to request a rental'); return; }
    try {
      await api.post(`/rentals/${rentalId}/request`, form);
      toast.success('Rental request sent!');
      setSelectedRental(null);
    } catch (err) { toast.error(err.response?.data?.message || 'Request failed'); }
  };

  const filtered = rentals.filter(r => r.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white uppercase tracking-tight">Campus Rentals</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Borrow tools, books, and gear from peers locally</p>
          </div>
          {isAuthenticated && (
            <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
              <span>+</span> List for Rent
            </button>
          )}
        </div>

        <div className="card p-4 mb-6">
          <input 
            className="input mb-4" 
            placeholder="🔍 Search for items (cameras, tools, books...)" 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button 
                key={cat} 
                onClick={() => { setActiveCategory(cat); setPage(1); }}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat ? 'bg-secondary-600 text-white shadow-lg shadow-secondary-500/30' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? <Loader /> : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📦</div>
            <p className="text-xl font-semibold text-gray-600 dark:text-gray-400">No rentals available in this category</p>
          </div>
        ) : (
          <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map(r => (
              <RentalCard key={r._id} rental={r} onRequest={setSelectedRental} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary disabled:opacity-40">← Prev</button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i + 1} onClick={() => setPage(i + 1)}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${page === i + 1 ? 'bg-primary-600 text-white shadow-lg' : 'btn-secondary'}`}>
                {i + 1}
              </button>
            ))}
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary disabled:opacity-40">Next →</button>
          </div>
        )}
      </div>

      {selectedRental && (
        <RentalRequestModal 
          rental={selectedRental} 
          onClose={() => setSelectedRental(null)} 
          onSubmit={handleRequest} 
        />
      )}
      
      {showAddModal && (
        <AddRentalModal 
          onClose={() => setShowAddModal(false)} 
          onSuccess={() => { setShowAddModal(false); fetchRentals(); }} 
        />
      )}
    </div>
  );
};

export default Rentals;
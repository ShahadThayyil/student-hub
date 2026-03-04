import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Loader from '../components/common/Loader';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { 
  HiOutlineSearch, 
  HiOutlinePlus, 
  HiOutlineFilter, 
  HiOutlineCube, 
  HiOutlineCalendar,
  HiOutlineCurrencyRupee,
  HiOutlineShieldCheck
} from 'react-icons/hi';

const CATEGORIES = ['All', 'Electronics', 'Books', 'Sports Equipment', 'Clothing', 'Tools', 'Other'];

// --- MODERN RENTAL CARD ---
const RentalCard = ({ rental, onRequest }) => {
  const { user } = useAuth();
  const isOwner = user?._id === rental.owner?._id || user?._id === rental.owner;

  return (
    <div className="group bg-white rounded-[32px] border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 transform-gpu">
      <Link to={`/rentals/${rental._id}`}>
        <div className="relative h-52 bg-gray-50 overflow-hidden m-2 rounded-[24px]">
          <img 
            src={rental.images?.[0] || 'https://placehold.co/400x300/f8fafc/94a3b8?text=Rental'}
            alt={rental.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
          />
          <div className="absolute top-3 left-3">
            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border border-white/20 backdrop-blur-md ${rental.isAvailable ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
              {rental.isAvailable ? 'Available' : 'Rented'}
            </span>
          </div>
        </div>
      </Link>

      <div className="p-5 pt-3">
        <Link to={`/rentals/${rental._id}`}>
          <h3 className="font-extrabold text-gray-950 text-lg tracking-tight leading-tight mb-2 hover:text-emerald-600 transition-colors truncate">
            {rental.title}
          </h3>
        </Link>
        <p className="text-xs font-medium text-gray-500 line-clamp-2 mb-4 leading-relaxed">{rental.description}</p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Rate / Day</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-gray-950 tracking-tighter">₹{rental.pricePerDay}</span>
            </div>
          </div>
          {rental.depositAmount > 0 && (
            <div className="px-3 py-1.5 bg-amber-50 rounded-xl border border-amber-100">
               <p className="text-[9px] font-black text-amber-600 uppercase tracking-tighter">🔒 Deposit: ₹{rental.depositAmount}</p>
            </div>
          )}
        </div>

        <div className="mt-2 pt-4 border-t border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img 
              src={rental.owner?.profileImage || `https://ui-avatars.com/api/?name=${rental.owner?.name}&background=10b981&color=fff&size=32`}
              className="w-6 h-6 rounded-lg object-cover ring-2 ring-white" 
              alt={rental.owner?.name} 
            />
            <span className="text-[10px] font-bold text-gray-900 uppercase tracking-tight truncate max-w-[80px]">{rental.owner?.name?.split(' ')[0]}</span>
          </div>
          
      
        </div>
      </div>
    </div>
  );
};

// --- MODERN REQUEST MODAL ---
const RentalRequestModal = ({ rental, onClose, onSubmit }) => {
  const [form, setForm] = useState({ fromDate: '', toDate: '' });
  const days = form.fromDate && form.toDate
    ? Math.max(1, Math.ceil((new Date(form.toDate) - new Date(form.fromDate)) / (1000 * 60 * 60 * 24))) : 0;

  return (
    <div className="fixed inset-0 bg-gray-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-in fade-in duration-300" onClick={onClose}>
      <div className="bg-white rounded-[40px] p-8 w-full max-w-md shadow-2xl border border-gray-100" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-xl">
             <HiOutlineCalendar />
          </div>
          <div>
            <h3 className="text-xl font-black text-gray-950 tracking-tighter">Request Rental</h3>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest truncate max-w-[200px]">{rental?.title}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-3xl border border-gray-100">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block px-1">Duration Setup</label>
            <div className="grid grid-cols-2 gap-3">
              <input type="date" className="w-full bg-white p-2 rounded-xl border border-gray-100 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500/20" min={new Date().toISOString().split('T')[0]}
                value={form.fromDate} onChange={e => setForm(p => ({ ...p, fromDate: e.target.value }))} />
              <input type="date" className="w-full bg-white p-2 rounded-xl border border-gray-100 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500/20" min={form.fromDate || new Date().toISOString().split('T')[0]}
                value={form.toDate} onChange={e => setForm(p => ({ ...p, toDate: e.target.value }))} />
            </div>
          </div>

          {days > 0 && (
            <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-5 space-y-2">
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-emerald-600">
                <span>Total Days</span>
                <span className="text-sm">{days} Days</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Grand Total</span>
                <span className="text-xl font-black text-emerald-700 tracking-tighter">₹{days * (rental?.pricePerDay || 0)}</span>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button onClick={onClose} className="flex-1 py-4 font-bold text-gray-400 text-xs uppercase tracking-widest">Cancel</button>
            <button 
              onClick={() => onSubmit(rental._id, form)} 
              disabled={!form.fromDate || !form.toDate} 
              className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-500/20 disabled:opacity-30 transition-all active:scale-95"
            >
              Send Request
            </button>
          </div>
        </div>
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

  const fetchRentals = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (activeCategory !== 'All') params.category = activeCategory;
      const { data } = await api.get('/rentals', { params });
      setRentals(data.rentals);
      setTotalPages(data.pages);
    } catch { toast.error('Failed to load rentals'); }
    setLoading(false);
  }, [activeCategory, page]);

  useEffect(() => { fetchRentals(); }, [fetchRentals]);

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
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-emerald-600">
               <HiOutlineShieldCheck />
               <span className="text-[10px] font-black uppercase tracking-widest">Verified Campus Inventory</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-gray-950 tracking-tighter leading-none">
              Resources<span className="text-emerald-600">.</span>
            </h1>
            <p className="text-gray-500 font-medium max-w-md">Borrow tools, textbooks, and gear from peers in your campus ecosystem.</p>
          </div>
      
        </div>

        {/* --- SEARCH & CATEGORY ISLAND --- */}
        <div className="bg-gray-50/50 backdrop-blur-xl border border-gray-100 p-6 rounded-[40px] mb-12 space-y-6">
          <div className="relative group">
            <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-600 transition-colors text-xl" />
            <input 
              className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none font-medium" 
              placeholder="Search for gear, cameras, or textbooks..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 mr-2 text-gray-400">
              <HiOutlineFilter />
              <span className="text-[10px] font-black uppercase tracking-widest">Filter</span>
            </div>
            {CATEGORIES.map(cat => (
              <button 
                key={cat} 
                onClick={() => { setActiveCategory(cat); setPage(1); }}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300 ${
                  activeCategory === cat 
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 scale-105' 
                    : 'bg-white text-gray-500 hover:text-gray-900 border border-gray-100 shadow-sm'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* --- GRID (NO GSAP STAGGER) --- */}
        {loading ? <Loader /> : filtered.length === 0 ? (
          <div className="text-center py-32 bg-gray-50 rounded-[60px] border border-dashed border-gray-200">
            <div className="text-8xl mb-6 grayscale opacity-20"><HiOutlineCube className="mx-auto" /></div>
            <p className="text-2xl font-black text-gray-900 tracking-tight uppercase">No rentals found</p>
            <p className="text-gray-500 mt-2">Adjust your filters or be the first to list an item.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filtered.map(r => (
              <RentalCard key={r._id} rental={r} onRequest={setSelectedRental} />
            ))}
          </div>
        )}

        {/* --- PAGINATION --- */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-20">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-4 bg-gray-100 text-gray-900 rounded-2xl font-bold disabled:opacity-20 hover:bg-gray-200 transition-colors active:scale-95">←</button>
            <div className="flex gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-100">
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i + 1} onClick={() => setPage(i + 1)}
                  className={`w-12 h-12 rounded-xl text-sm font-bold transition-all ${page === i + 1 ? 'bg-white text-emerald-600 shadow-md scale-110' : 'text-gray-400 hover:text-gray-900'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="p-4 bg-gray-100 text-gray-900 rounded-2xl font-bold disabled:opacity-20 hover:bg-gray-200 transition-colors active:scale-95">→</button>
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
    </div>
  );
};

export default Rentals;
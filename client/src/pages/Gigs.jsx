import { useState, useEffect, useCallback } from 'react'; // Removed useRef
import { Link } from 'react-router-dom';
import { getServices } from '../services/gigService';
import GigCard from '../components/gigs/GigCard';
import Loader from '../components/common/Loader';
import { useAuth } from '../context/AuthContext';
import { 
  HiOutlineSearch, 
  HiOutlinePlus, 
  HiOutlineFilter, 
  HiOutlineLightningBolt,
  HiOutlineSparkles
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const CATEGORIES = ['All', 'Tutoring', 'Assignment Help', 'Report Writing', 'Technical Support', 'Graphic Design', 'Photography', 'Music', 'Other'];

const Gigs = () => {
  const { isAuthenticated } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (activeCategory !== 'All') params.category = activeCategory;
      if (search) params.search = search;
      const { data } = await getServices(params);
      setServices(data.services);
      setTotalPages(data.pages);
    } catch { 
      toast.error('Failed to load services'); 
    } finally {
      setLoading(false);
    }
  }, [activeCategory, search, page]);

  useEffect(() => { fetchServices(); }, [fetchServices]);

  // REMOVED GSAP EFFECT: Content now renders instantly without visibility glitches

  return (
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* --- EDITORIAL HEADER --- */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-4">
          
            <h1 className="text-6xl md:text-8xl font-black text-gray-950 tracking-tighter leading-none">
              Student<span className="text-violet-600">Gigs.</span>
            </h1>
            <p className="text-gray-500 font-medium max-w-md">
              Hire talented peers for your projects or offer your own skills to the campus community.
            </p>
          </div>
        
        </div>

        {/* --- GLASSMORPHIC FILTER ISLAND --- */}
        <div className="bg-gray-50/50 backdrop-blur-xl border border-gray-100 p-6 rounded-[40px] mb-12 space-y-6">
          <div className="relative group">
            <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-violet-600 transition-colors text-xl" />
            <input 
              className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 transition-all outline-none font-medium" 
              placeholder="Search for tutors, designers, or writers..." 
              value={search} 
              onChange={e => { setSearch(e.target.value); setPage(1); }} 
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 mr-2 text-gray-400">
              <HiOutlineFilter />
              <span className="text-[10px] font-black uppercase tracking-widest">Skills</span>
            </div>
            {CATEGORIES.map(cat => (
              <button 
                key={cat} 
                onClick={() => { setActiveCategory(cat); setPage(1); }}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300 ${
                  activeCategory === cat 
                    ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20 scale-105' 
                    : 'bg-white text-gray-500 hover:text-gray-900 border border-gray-100 shadow-sm'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* --- GIG GRID (No GSAP Stagger) --- */}
        {loading ? <Loader /> : services.length === 0 ? (
          <div className="text-center py-32 bg-gray-50 rounded-[60px] border border-dashed border-gray-200">
            <div className="text-8xl mb-6 grayscale opacity-20"><HiOutlineLightningBolt className="mx-auto" /></div>
            <p className="text-2xl font-black text-gray-900 tracking-tight uppercase">No services found</p>
            <p className="text-gray-500 mt-2">Be the first to offer a skill in this category!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {services.map(s => (
              <GigCard key={s._id} service={s} />
            ))}
          </div>
        )}

        {/* --- MODERN PAGINATION --- */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-20">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-4 bg-gray-100 text-gray-900 rounded-2xl font-bold disabled:opacity-20 hover:bg-gray-200 transition-colors active:scale-95">←</button>
            <div className="flex gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-100">
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i + 1} onClick={() => setPage(i + 1)}
                  className={`w-12 h-12 rounded-xl text-sm font-bold transition-all ${page === i + 1 ? 'bg-white text-violet-600 shadow-md scale-110' : 'text-gray-400 hover:text-gray-900'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="p-4 bg-gray-100 text-gray-900 rounded-2xl font-bold disabled:opacity-20 hover:bg-gray-200 transition-colors active:scale-95">→</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Gigs;
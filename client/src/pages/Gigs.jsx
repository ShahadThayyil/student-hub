import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getServices } from '../services/gigService';
import GigCard from '../components/gigs/GigCard';
import Loader from '../components/common/Loader';
import { staggerCards } from '../animations/gsap';
import { useAuth } from '../context/AuthContext';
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
  const gridRef = useRef();

  const fetchServices = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (activeCategory !== 'All') params.category = activeCategory;
      if (search) params.search = search;
      const { data } = await getServices(params);
      setServices(data.services);
      setTotalPages(data.pages);
    } catch { toast.error('Failed to load services'); }
    setLoading(false);
  };

  useEffect(() => { fetchServices(); }, [activeCategory, search, page]);
  useEffect(() => { if (!loading && services.length > 0 && gridRef.current) staggerCards(gridRef.current.children); }, [loading, services]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Student Gigs</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Hire talented students or offer your skills</p>
          </div>
        </div>

        <div className="card p-4 mb-6">
          <input className="input mb-4" placeholder="🔍 Search services..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }} />
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => { setActiveCategory(cat); setPage(1); }}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? <Loader /> : services.length === 0 ? (
          <div className="text-center py-20"><div className="text-6xl mb-4">⚡</div><p className="text-xl font-semibold text-gray-600 dark:text-gray-400">No services found</p></div>
        ) : (
          <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {services.map(s => <GigCard key={s._id} service={s} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default Gigs;
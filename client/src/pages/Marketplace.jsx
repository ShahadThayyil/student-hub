import { useState, useEffect, useCallback } from 'react'; // Removed useRef
import { Link } from 'react-router-dom';
import { getProducts } from '../services/productService';
import ProductCard from '../components/marketplace/ProductCard';
import Loader from '../components/common/Loader';
// import { staggerCards } from '../animations/gsap'; // REMOVED GSAP
import { useAuth } from '../context/AuthContext';
import { HiOutlineSearch, HiOutlinePlus, HiOutlineFilter, HiOutlineAdjustments } from 'react-icons/hi';
import toast from 'react-hot-toast';

const CATEGORIES = ['All', 'Books', 'Electronics', 'Stationery', 'Clothing', 'Sports', 'Furniture', 'Other'];

const Marketplace = () => {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({ category: '', search: '', minPrice: '', maxPrice: '' });
  const [activeCategory, setActiveCategory] = useState('All');
  // const gridRef = useRef(); // REMOVED gridRef

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (filters.category) params.category = filters.category;
      if (filters.search) params.search = filters.search;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      const { data } = await getProducts(params);
      setProducts(data.products);
      setTotalPages(data.pages);
    } catch { 
      toast.error('Failed to load products'); 
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // REMOVED THE ENTIRE GSAP STAGGER EFFECT
  // This was the primary cause of cards having 0 opacity on load.

  const setCategory = (cat) => {
    setActiveCategory(cat);
    setFilters(p => ({ ...p, category: cat === 'All' ? '' : cat }));
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* --- HEADER SECTION --- */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-4">
            <h1 className="text-6xl md:text-8xl font-black text-gray-950 tracking-tighter leading-none">
              Market<span className="text-primary-600">place.</span>
            </h1>
            <p className="text-gray-500 font-medium max-w-md">
              Discover unique deals and essentials curated by students, for students.
            </p>
          </div>
          
        </div>

        {/* --- FILTER ISLAND --- */}
        <div className="bg-gray-50/50 backdrop-blur-xl border border-gray-100 p-6 rounded-[40px] mb-12 space-y-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1 group">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-600 transition-colors text-xl" />
              <input 
                className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium" 
                placeholder="Search for textbooks, electronics..." 
                value={filters.search}
                onChange={e => { setFilters(p => ({ ...p, search: e.target.value })); setPage(1); }} 
              />
            </div>
            
            <div className="flex items-center gap-3 bg-white p-2 border border-gray-200 rounded-2xl">
              <div className="flex items-center px-3 gap-2 text-gray-400">
                <HiOutlineAdjustments />
                <span className="text-xs font-bold uppercase tracking-tighter">Price Range</span>
              </div>
              <input 
                className="w-24 py-2 px-3 bg-gray-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary-500/20 outline-none" 
                placeholder="Min ₹" 
                type="number" 
                value={filters.minPrice}
                onChange={e => { setFilters(p => ({ ...p, minPrice: e.target.value })); setPage(1); }} 
              />
              <span className="text-gray-300">—</span>
              <input 
                className="w-24 py-2 px-3 bg-gray-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary-500/20 outline-none" 
                placeholder="Max ₹" 
                type="number" 
                value={filters.maxPrice}
                onChange={e => { setFilters(p => ({ ...p, maxPrice: e.target.value })); setPage(1); }} 
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 mr-2 text-gray-400">
              <HiOutlineFilter />
              <span className="text-[10px] font-black uppercase tracking-widest">Categories</span>
            </div>
            {CATEGORIES.map(cat => (
              <button 
                key={cat} 
                onClick={() => setCategory(cat)}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300 ${
                  activeCategory === cat 
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/20 scale-105' 
                    : 'bg-white text-gray-500 hover:text-gray-900 border border-gray-100 hover:border-gray-300 shadow-sm'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* --- PRODUCT GRID (Removed gridRef) --- */}
        {loading ? <Loader /> : products.length === 0 ? (
          <div className="text-center py-32 bg-gray-50 rounded-[60px] border border-dashed border-gray-200">
            <div className="text-8xl mb-6 grayscale opacity-20">📦</div>
            <p className="text-2xl font-black text-gray-900 tracking-tight">No products found</p>
            <p className="text-gray-500 mt-2">Try adjusting your filters or search terms.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map(p => (
              <ProductCard 
                key={p._id} 
                product={p} 
                onWishlistChange={fetchProducts} 
              />
            ))}
          </div>
        )}

        {/* --- PAGINATION --- */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-20">
            <button 
              disabled={page === 1} 
              onClick={() => setPage(p => p - 1)} 
              className="p-4 bg-gray-100 text-gray-900 rounded-2xl font-bold disabled:opacity-20 hover:bg-gray-200 transition-colors active:scale-95"
            >
              ←
            </button>
            
            <div className="flex gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-100">
              {Array.from({ length: totalPages }, (_, i) => (
                <button 
                  key={i + 1} 
                  onClick={() => setPage(i + 1)}
                  className={`w-12 h-12 rounded-xl text-sm font-bold transition-all ${
                    page === i + 1 
                      ? 'bg-white text-primary-600 shadow-md scale-110' 
                      : 'text-gray-400 hover:text-gray-900'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button 
              disabled={page === totalPages} 
              onClick={() => setPage(p => p + 1)} 
              className="p-4 bg-gray-100 text-gray-900 rounded-2xl font-bold disabled:opacity-20 hover:bg-gray-200 transition-colors active:scale-95"
            >
              →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;
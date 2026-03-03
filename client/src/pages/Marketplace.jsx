import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../services/productService';
import ProductCard from '../components/marketplace/ProductCard';
import Loader from '../components/common/Loader';
import { staggerCards, fadeInLeft } from '../animations/gsap';
import { useAuth } from '../context/AuthContext';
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
  const gridRef = useRef();
  const filtersRef = useRef();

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
    } catch { toast.error('Failed to load products'); }
    setLoading(false);
  }, [page, filters]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => { if (!loading && products.length > 0 && gridRef.current) staggerCards(gridRef.current.children); }, [loading, products]);
  //useEffect(() => { if (filtersRef.current) fadeInLeft(filtersRef.current); }, []);

  const setCategory = (cat) => {
    setActiveCategory(cat);
    setFilters(p => ({ ...p, category: cat === 'All' ? '' : cat }));
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Marketplace</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Find great deals from students on your campus</p>
          </div>
          {isAuthenticated && (
            <Link to="/dashboard" className="btn-primary flex items-center gap-2">+ Post Listing</Link>
          )}
        </div>

        <div ref={filtersRef} className="card p-4 mb-6 gsap-anim">
          <div className="flex flex-col md:flex-row gap-4">
            <input className="input flex-1" placeholder="🔍 Search products..." value={filters.search}
              onChange={e => { setFilters(p => ({ ...p, search: e.target.value })); setPage(1); }} />
            <div className="flex gap-2">
              <input className="input w-32" placeholder="Min ₹" type="number" value={filters.minPrice}
                onChange={e => { setFilters(p => ({ ...p, minPrice: e.target.value })); setPage(1); }} />
              <input className="input w-32" placeholder="Max ₹" type="number" value={filters.maxPrice}
                onChange={e => { setFilters(p => ({ ...p, maxPrice: e.target.value })); setPage(1); }} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? <Loader /> : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📦</div>
            <p className="text-xl font-semibold text-gray-600 dark:text-gray-400">No products found</p>
          </div>
        ) : (
          <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map(p => <ProductCard key={p._id} product={p} onWishlistChange={fetchProducts} />)}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary disabled:opacity-40">← Prev</button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i + 1} onClick={() => setPage(i + 1)}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${page === i + 1 ? 'bg-primary-600 text-white' : 'btn-secondary'}`}>
                {i + 1}
              </button>
            ))}
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary disabled:opacity-40">Next →</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;
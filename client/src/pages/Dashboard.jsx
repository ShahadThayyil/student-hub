import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProducts, deleteProduct } from '../services/productService';
import { staggerCards } from '../animations/gsap';
import ProductForm from '../components/marketplace/ProductForm';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [myProducts, setMyProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const gridRef = useRef();
  const TABS = ['overview', 'my listings', 'sell'];

  const fetchMyProducts = async () => {
    setLoading(true);
    try {
      const { data } = await getProducts({});
      setMyProducts(data.products.filter(p => p.seller?._id === user._id || p.seller === user._id));
    } catch { toast.error('Failed to load products'); }
    setLoading(false);
  };

  useEffect(() => { fetchMyProducts(); }, []);

  useEffect(() => {
    if (!loading && myProducts.length > 0 && gridRef.current) {
      staggerCards(gridRef.current.children);
    }
  }, [loading, myProducts]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this listing?')) return;
    try {
      await deleteProduct(id);
      setMyProducts(p => p.filter(item => item._id !== id));
      toast.success('Listing deleted');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card p-6 mb-8 bg-gradient-to-r from-primary-600 to-secondary-600 text-white border-0">
          <div className="flex items-center gap-4">
            <img
              src={user?.profileImage || `https://ui-avatars.com/api/?name=${user?.name}&background=ffffff&color=3b82f6&size=80`}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-white/30" alt="avatar"
            />
            <div>
              <h1 className="text-2xl font-bold">Welcome, {user?.name?.split(' ')[0]}! 👋</h1>
              <p className="text-primary-100">{user?.college} · {user?.department} · Year {user?.year}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'My Listings', value: myProducts.length, icon: '📦' },
            { label: 'Wishlist', value: user?.wishlist?.length || 0, icon: '❤️' },
            { label: 'Active', value: myProducts.filter(p => p.isAvailable).length, icon: '✅' },
            { label: 'Views', value: myProducts.reduce((acc, p) => acc + p.views, 0), icon: '👁️' },
          ].map(s => (
            <div key={s.label} className="card p-5">
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</div>
              <div className="text-sm text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize whitespace-nowrap ${
                tab === t ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}>
              {t}
            </button>
          ))}
        </div>

        {tab === 'sell' && (
          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Create New Listing</h2>
            <ProductForm onSuccess={() => { fetchMyProducts(); setTab('my listings'); }} />
          </div>
        )}

        {tab === 'my listings' && (
          loading ? <Loader /> : myProducts.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">📦</div>
              <p className="text-lg font-semibold text-gray-600 dark:text-gray-400">No listings yet</p>
              <button onClick={() => setTab('sell')} className="btn-primary mt-4">Create First Listing</button>
            </div>
          ) : (
            <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {myProducts.map(product => (
                <div key={product._id} className="card overflow-hidden gsap-anim">
                  <img src={product.images?.[0] || 'https://placehold.co/400x200/e2e8f0/94a3b8?text=No+Image'}
                    className="w-full h-40 object-cover" alt={product.title} />
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">{product.title}</h3>
                    <p className="text-primary-600 dark:text-primary-400 font-bold mt-1">₹{product.price}</p>
                    <div className="flex gap-2 mt-4">
                      <span className={`badge flex-1 justify-center ${product.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {product.isAvailable ? 'Active' : 'Inactive'}
                      </span>
                      <button onClick={() => handleDelete(product._id)} className="btn-danger text-xs px-3 py-1.5">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'overview' && (
          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Quick Overview</h2>
            <p className="text-gray-600 dark:text-gray-400">
              You have <strong>{myProducts.length}</strong> listings, <strong>{myProducts.filter(p => p.isAvailable).length}</strong> active.
              Your listings have been viewed <strong>{myProducts.reduce((acc, p) => acc + p.views, 0)}</strong> times.
            </p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setTab('sell')} className="btn-primary">Post New Listing</button>
              <button onClick={() => setTab('my listings')} className="btn-secondary">View All Listings</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
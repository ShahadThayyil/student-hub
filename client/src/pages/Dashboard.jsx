import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api'; 
import { staggerCards } from '../animations/gsap';
import ProductForm from '../components/marketplace/ProductForm';
import GigForm from '../components/gigs/GigForm';
import RentalForm from '../components/marketplace/RentalForm';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [editingItem, setEditingItem] = useState(null); // Track the item to edit
  const gridRef = useRef();
  
  const TABS = ['overview', 'my listings', 'sell', 'add gig', 'add rental'];

  const fetchMyData = async () => {
    setLoading(true);
    try {
      const [prodRes, gigRes, rentRes] = await Promise.all([
        api.get('/products'),
        api.get('/gigs'),
        api.get('/rentals')
      ]);

      const ownProds = prodRes.data.products
        .filter(p => (p.seller?._id || p.seller) === user._id)
        .map(p => ({ ...p, type: 'product' }));
      
      const ownGigs = gigRes.data.services
        .filter(s => (s.provider?._id || s.provider) === user._id)
        .map(g => ({ ...g, type: 'gig', title: g.skillTitle, images: g.portfolio }));
      
      const ownRents = rentRes.data.rentals
        .filter(r => (r.owner?._id || r.owner) === user._id)
        .map(r => ({ ...r, type: 'rental', price: r.pricePerDay }));

      setMyListings([...ownProds, ...ownGigs, ...ownRents]);
    } catch (err) { 
      toast.error('Failed to load listings'); 
    }
    setLoading(false);
  };

  useEffect(() => { fetchMyData(); }, []);

  useEffect(() => {
    if (!loading && myListings.length > 0 && gridRef.current) {
      staggerCards(gridRef.current.querySelectorAll('.gsap-anim'));
    }
  }, [loading, myListings, tab]);

  const handleDelete = async (id, type) => {
    if (!confirm(`Delete this ${type}?`)) return;
    try {
      const endpoint = type === 'gig' ? `/gigs/${id}` : type === 'rental' ? `/rentals/${id}` : `/products/${id}`;
      await api.delete(endpoint);
      setMyListings(p => p.filter(item => item._id !== id));
      toast.success('Listing deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const ListingSection = ({ title, items, type }) => (
    items.length > 0 && (
      <div className="mb-10">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          {type === 'product' ? '📦' : type === 'gig' ? '💼' : '🏠'} {title}
          <span className="text-xs font-normal bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full text-gray-600 dark:text-gray-400">
            {items.length}
          </span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(item => (
            <div key={item._id} className="card overflow-hidden gsap-anim relative border-t-4 border-primary-500">
              <img src={item.images?.[0] || 'https://placehold.co/400x200'} className="w-full h-40 object-cover" alt={item.title} />
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white truncate">{item.title}</h3>
                <p className="text-primary-600 dark:text-primary-400 font-bold mt-1">₹{item.price}{item.type === 'rental' ? '/day' : ''}</p>
                <div className="flex gap-2 mt-4">
                  <button onClick={() => setEditingItem(item)} className="flex-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 py-1.5 rounded-lg text-xs font-bold hover:bg-primary-600 hover:text-white transition-all">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(item._id, item.type)} className="btn-danger text-xs px-3 py-1.5">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Section */}
        <div className="card p-6 mb-8 bg-gradient-to-r from-primary-600 to-secondary-600 text-white border-0 shadow-lg">
          <div className="flex items-center gap-4">
            <img src={user?.profileImage || `https://ui-avatars.com/api/?name=${user?.name}&background=ffffff&color=3b82f6&size=80`} className="w-16 h-16 rounded-2xl object-cover border-2 border-white/30" alt="avatar" />
            <div>
              <h1 className="text-2xl font-bold">Welcome, {user?.name?.split(' ')[0]}! 👋</h1>
              <p className="text-primary-100 text-xs font-semibold">{user?.college} · {user?.department}</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 no-scrollbar">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all capitalize whitespace-nowrap shadow-sm ${tab === t ? 'bg-primary-600 text-white shadow-primary-500/20' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300'}`}>
              {t}
            </button>
          ))}
        </div>

        {/* Listing Sections */}
        {tab === 'my listings' && (
          <div ref={gridRef}>
            {loading ? <Loader /> : myListings.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl"><p className="text-lg text-gray-500">No listings found.</p></div>
            ) : (
              <>
                <ListingSection title="Marketplace Products" items={myListings.filter(i => i.type === 'product')} type="product" />
                <ListingSection title="Professional Gigs" items={myListings.filter(i => i.type === 'gig')} type="gig" />
                <ListingSection title="Rental Items" items={myListings.filter(i => i.type === 'rental')} type="rental" />
              </>
            )}
          </div>
        )}

        {/* Form rendering for new items */}
        {tab === 'sell' && <div className="card p-8 max-w-2xl mx-auto"><ProductForm onSuccess={() => { fetchMyData(); setTab('my listings'); }} /></div>}
        {tab === 'add gig' && <div className="card p-8 max-w-2xl mx-auto"><GigForm onSuccess={() => { fetchMyData(); setTab('my listings'); }} /></div>}
        {tab === 'add rental' && <div className="card p-8 max-w-2xl mx-auto"><RentalForm onSuccess={() => { fetchMyData(); setTab('my listings'); }} /></div>}

        {/* Global Edit Modal */}
        {editingItem && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setEditingItem(null)}>
            <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 relative shadow-2xl" onClick={e => e.stopPropagation()}>
              <button onClick={() => setEditingItem(null)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">✕</button>
              <h2 className="text-2xl font-bold mb-6 dark:text-white capitalize">Edit {editingItem.type}</h2>
              
              {editingItem.type === 'product' && <ProductForm initialData={editingItem} onSuccess={() => { fetchMyData(); setEditingItem(null); }} />}
              {editingItem.type === 'gig' && <GigForm initialData={editingItem} onSuccess={() => { fetchMyData(); setEditingItem(null); }} />}
              {editingItem.type === 'rental' && <RentalForm initialData={editingItem} onSuccess={() => { fetchMyData(); setEditingItem(null); }} />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
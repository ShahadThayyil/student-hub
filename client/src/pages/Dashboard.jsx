import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom'; // Added for navigation
import api from '../services/api'; 
import ProductForm from '../components/marketplace/ProductForm';
import GigForm from '../components/gigs/GigForm';
import RentalForm from '../components/marketplace/RentalForm';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';

// New Icons & Charts
import { 
  HiOutlineViewGrid, HiOutlineCube, HiOutlineLightningBolt, 
  HiOutlineCalendar, HiOutlinePlus, HiOutlineTrash, 
  HiOutlinePencilAlt, HiOutlineChartBar, HiOutlineHome, HiOutlineChevronLeft 
} from 'react-icons/hi';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar 
} from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [editingItem, setEditingItem] = useState(null);

  // Stats Logic for Charts
  const statsData = [
    { name: 'Mon', views: 40, sales: 24 },
    { name: 'Tue', views: 30, sales: 13 },
    { name: 'Wed', views: 20, sales: 98 },
    { name: 'Thu', views: 27, sales: 39 },
    { name: 'Fri', views: 18, sales: 48 },
    { name: 'Sat', views: 23, sales: 38 },
    { name: 'Sun', views: 34, sales: 43 },
  ];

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

  const handleDelete = async (id, type) => {
    if (!window.confirm(`Delete this ${type}?`)) return;
    try {
      const endpoint = type === 'gig' ? `/gigs/${id}` : type === 'rental' ? `/rentals/${id}` : `/products/${id}`;
      await api.delete(endpoint);
      setMyListings(p => p.filter(item => item._id !== id));
      toast.success('Listing deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <HiOutlineViewGrid /> },
    { id: 'my listings', label: 'Inventory', icon: <HiOutlineCube /> },
    { id: 'sell', label: 'Sell Item', icon: <HiOutlinePlus /> },
    { id: 'add gig', label: 'Add Gig', icon: <HiOutlineLightningBolt /> },
    { id: 'add rental', label: 'Rent Out', icon: <HiOutlineCalendar /> },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      
      {/* --- SIDEBAR (Desktop) --- */}
      <aside className="hidden md:flex w-72 flex-col bg-gray-50 border-r border-gray-100 sticky top-0 h-screen p-6">
        {/* Back to Home Button - Desktop */}
        <Link 
          to="/" 
          className="mb-8 flex items-center gap-2 text-gray-400 hover:text-primary-600 transition-colors group"
        >
          <div className="w-8 h-8 rounded-lg bg-white border border-gray-100 flex items-center justify-center group-hover:border-primary-100 group-hover:bg-primary-50 transition-all">
            <HiOutlineChevronLeft className="text-sm" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">Return to Hub</span>
        </Link>

        <div className="mb-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white text-xl">
            <HiOutlineChartBar />
          </div>
          <span className="text-xl font-black text-gray-950 tracking-tighter uppercase italic">Console</span>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl font-bold transition-all text-sm uppercase tracking-widest ${
                tab === item.id ? 'bg-primary-600 text-white shadow-xl shadow-primary-500/20' : 'text-gray-400 hover:bg-gray-100 hover:text-gray-950'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 bg-white rounded-3xl border border-gray-100 mt-auto">
          <div className="flex items-center gap-3">
            <img src={user?.profileImage || `https://ui-avatars.com/api/?name=${user?.name}`} className="w-10 h-10 rounded-xl" alt="u" />
            <div className="overflow-hidden">
              <p className="text-[10px] font-black text-gray-950 uppercase truncate">{user?.name}</p>
              <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest truncate">{user?.college}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* --- BOTTOM BAR (Mobile) --- */}
      <div className="md:hidden fixed bottom-6 left-6 right-6 h-16 bg-white/80 backdrop-blur-2xl border border-gray-100 rounded-full z-50 flex items-center justify-around px-2 shadow-2xl">
        {/* Back to Home - Mobile */}
        <Link to="/" className="p-3 text-gray-400 hover:text-primary-600">
          <HiOutlineHome className="text-2xl" />
        </Link>

        {navItems.map(item => (
          <button 
            key={item.id} 
            onClick={() => setTab(item.id)}
            className={`p-3 rounded-full transition-all ${tab === item.id ? 'bg-primary-600 text-white' : 'text-gray-400'}`}
          >
            <span className="text-2xl">{item.icon}</span>
          </button>
        ))}
      </div>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 p-6 md:p-12 pb-32 md:pb-12">
        
        {/* Header Protocol */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-12">
          <div>
            <h1 className="text-5xl md:text-7xl font-black text-gray-950 tracking-tighter leading-none capitalize">
              {tab}.
            </h1>
            <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">
              System Control / {user?.department} / CampusHive Protocol
            </p>
          </div>
          
          <div className="hidden lg:flex gap-4">
             <div className="text-right">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Global Status</p>
                <p className="text-emerald-500 font-black text-xs uppercase tracking-tighter">● System Online</p>
             </div>
          </div>
        </div>

        {/* --- OVERVIEW TAB --- */}
        {tab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-700">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Listings', val: myListings.length, color: 'text-primary-600' },
                { label: 'Profile Views', val: '1.2k', color: 'text-violet-600' },
                { label: 'Pending Chats', val: '8', color: 'text-emerald-600' },
                { label: 'Account Rank', val: 'Top 5%', color: 'text-amber-600' }
              ].map((m, i) => (
                <div key={i} className="bg-gray-50 p-6 rounded-[32px] border border-gray-100 hover:bg-white hover:shadow-xl transition-all cursor-default group">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{m.label}</p>
                  <p className={`text-3xl font-black tracking-tighter ${m.color}`}>{m.val}</p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm h-[400px]">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6">Interaction Traffic</h3>
                <ResponsiveContainer width="100%" height="80%">
                  <AreaChart data={statsData}>
                    <defs>
                      <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', fontWeight: 'bold' }} />
                    <Area type="monotone" dataKey="views" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorViews)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm h-[400px]">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6">Revenue Projections</h3>
                <ResponsiveContainer width="100%" height="80%">
                  <BarChart data={statsData}>
                    <Bar dataKey="sales" fill="#8b5cf6" radius={[10, 10, 10, 10]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* --- INVENTORY TAB --- */}
        {tab === 'my listings' && (
          <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">
            {loading ? <Loader /> : myListings.length === 0 ? (
               <div className="text-center py-32 bg-gray-50 rounded-[40px] border-dashed border-2 border-gray-200">
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Zero Intelligence Found</p>
               </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {myListings.map(item => (
                  <div key={item._id} className="group relative bg-white rounded-[32px] border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-500">
                    <div className="h-48 relative overflow-hidden m-2 rounded-[24px]">
                      <img src={item.images?.[0] || 'https://placehold.co/400x200'} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt={item.title} />
                      <span className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest text-gray-950">
                        {item.type}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="font-black text-gray-950 text-xl tracking-tighter uppercase truncate">{item.title}</h3>
                      <p className="text-primary-600 font-black text-2xl tracking-tighter mt-1">₹{item.price}{item.type === 'rental' ? '/d' : ''}</p>
                      
                      <div className="flex gap-3 mt-6">
                        <button onClick={() => setEditingItem(item)} className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-50 text-gray-950 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-950 hover:text-white transition-all">
                          <HiOutlinePencilAlt /> Edit
                        </button>
                        <button onClick={() => handleDelete(item._id, item.type)} className="p-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all">
                          <HiOutlineTrash />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- FORM RENDERING --- */}
        {(tab === 'sell' || tab === 'add gig' || tab === 'add rental') && (
          <div className="max-w-2xl mx-auto bg-gray-50 p-1 rounded-[40px] animate-in zoom-in-95 duration-500 shadow-2xl shadow-primary-500/5">
             <div className="bg-white p-8 md:p-12 rounded-[38px] border border-gray-100">
                {tab === 'sell' && <ProductForm onSuccess={() => { fetchMyData(); setTab('my listings'); }} />}
                {tab === 'add gig' && <GigForm onSuccess={() => { fetchMyData(); setTab('my listings'); }} />}
                {tab === 'add rental' && <RentalForm onSuccess={() => { fetchMyData(); setTab('my listings'); }} />}
             </div>
          </div>
        )}

      </main>

      {/* --- GLOBAL EDIT MODAL --- */}
      {editingItem && (
        <div className="fixed inset-0 bg-gray-950/40 backdrop-blur-xl z-[60] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[40px] p-8 md:p-12 relative shadow-2xl border border-gray-100" onClick={e => e.stopPropagation()}>
            <button onClick={() => setEditingItem(null)} className="absolute top-8 right-8 w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-950 transition-colors">✕</button>
            <h2 className="text-4xl font-black tracking-tighter mb-10 text-gray-950 uppercase">Update Intelligence</h2>
            {editingItem.type === 'product' && <ProductForm initialData={editingItem} onSuccess={() => { fetchMyData(); setEditingItem(null); }} />}
            {editingItem.type === 'gig' && <GigForm initialData={editingItem} onSuccess={() => { fetchMyData(); setEditingItem(null); }} />}
            {editingItem.type === 'rental' && <RentalForm initialData={editingItem} onSuccess={() => { fetchMyData(); setEditingItem(null); }} />}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
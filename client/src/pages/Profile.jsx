import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/authService';
import { getProducts } from '../services/productService';
import { getServices } from '../services/gigService';
import { fadeInUp, staggerCards } from '../animations/gsap';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';

const DEPARTMENTS = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Business', 'Arts', 'Commerce', 'Law', 'Medicine', 'Other'];

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('info');
  const [form, setForm] = useState({ name: user?.name || '', department: user?.department || '', year: user?.year || '' });
  const [profileImage, setProfileImage] = useState(null);
  const [preview, setPreview] = useState(user?.profileImage || '');
  const [saving, setSaving] = useState(false);
  const [myProducts, setMyProducts] = useState([]);
  const [myServices, setMyServices] = useState([]);
  const [loadingContent, setLoadingContent] = useState(false);
  const containerRef = useRef();
  const gridRef = useRef();

//   useEffect(() => { fadeInUp(containerRef.current); }, []);

  useEffect(() => {
    if (activeTab === 'listings') loadListings();
    if (activeTab === 'services') loadServices();
  }, [activeTab]);

  useEffect(() => {
    if (!loadingContent && gridRef.current?.children.length) staggerCards(gridRef.current.children);
  }, [loadingContent, myProducts, myServices]);

  const loadListings = async () => {
    setLoadingContent(true);
    try {
      const { data } = await getProducts({});
      setMyProducts(data.products.filter(p => p.seller?._id === user._id || p.seller === user._id));
    } catch { toast.error('Failed to load listings'); }
    setLoadingContent(false);
  };

  const loadServices = async () => {
    setLoadingContent(true);
    try {
      const { data } = await getServices({});
      setMyServices(data.services.filter(s => s.provider?._id === user._id || s.provider === user._id));
    } catch { toast.error('Failed to load services'); }
    setLoadingContent(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setProfileImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('department', form.department);
      fd.append('year', form.year);
      if (profileImage) fd.append('profileImage', profileImage);
      const { data } = await updateProfile(fd);
      updateUser({ name: data.name, department: data.department, year: data.year, profileImage: data.profileImage });
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    setSaving(false);
  };

  const TABS = [
    { key: 'info', label: '👤 Profile Info' },
    { key: 'listings', label: '📦 My Listings' },
    { key: 'services', label: '⚡ My Services' },
    { key: 'wishlist', label: '❤️ Wishlist' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div ref={containerRef} className="gsap-anim">
          <div className="card p-6 mb-6 bg-gradient-to-r from-primary-600 to-secondary-600 text-white border-0">
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="relative">
                <img src={preview || `https://ui-avatars.com/api/?name=${user?.name}&background=ffffff&color=3b82f6&size=100`}
                  className="w-24 h-24 rounded-2xl object-cover border-4 border-white/30" alt={user?.name} />
                {activeTab === 'info' && (
                  <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center cursor-pointer shadow-md hover:scale-110 transition-transform">
                    <span className="text-primary-600 text-sm">✏️</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                  </label>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold">{user?.name}</h1>
                <p className="text-primary-100">{user?.email}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="badge bg-white/20 text-white">{user?.college}</span>
                  <span className="badge bg-white/20 text-white">{user?.department}</span>
                  <span className="badge bg-white/20 text-white">Year {user?.year}</span>
                  {user?.role === 'admin' && <span className="badge bg-amber-400/80 text-amber-900">Admin</span>}
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {TABS.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                  activeTab === t.key ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}>
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'info' && (
            <form onSubmit={handleSave} className="card p-6 space-y-5">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Edit Profile</h2>
              <div><label className="label">Full Name</label>
                <input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required /></div>
              <div><label className="label">College</label>
                <input className="input bg-gray-50 dark:bg-gray-700/50" value={user?.college} disabled />
                <p className="text-xs text-gray-400 mt-1">College cannot be changed after registration</p></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Department</label>
                  <select className="input" value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))}>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select></div>
                <div><label className="label">Year</label>
                  <select className="input" value={form.year} onChange={e => setForm(p => ({ ...p, year: e.target.value }))}>
                    {[1,2,3,4,5].map(y => <option key={y} value={y}>{y}{y===1?'st':y===2?'nd':y===3?'rd':'th'} Year</option>)}
                  </select></div>
              </div>
              <button type="submit" disabled={saving} className="btn-primary w-full py-3">
                {saving ? 'Saving...' : '💾 Save Changes'}
              </button>
            </form>
          )}

          {activeTab === 'listings' && (
            loadingContent ? <Loader /> : myProducts.length === 0 ? (
              <div className="text-center py-16 card p-8"><div className="text-5xl mb-3">📦</div><p className="text-lg font-semibold text-gray-600 dark:text-gray-400">No listings yet</p></div>
            ) : (
              <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {myProducts.map(p => (
                  <div key={p._id} className="card overflow-hidden flex gsap-anim">
                    <img src={p.images?.[0] || 'https://placehold.co/100x100/e2e8f0/94a3b8?text=?'} className="w-24 h-24 object-cover flex-shrink-0" alt={p.title} />
                    <div className="p-3 flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white truncate">{p.title}</p>
                      <p className="text-primary-600 font-bold">₹{p.price}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`badge text-xs ${p.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{p.isAvailable ? 'Active' : 'Sold'}</span>
                        <span className="text-xs text-gray-400">👁 {p.views}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'services' && (
            loadingContent ? <Loader /> : myServices.length === 0 ? (
              <div className="text-center py-16 card p-8"><div className="text-5xl mb-3">⚡</div><p className="text-lg font-semibold text-gray-600 dark:text-gray-400">No services listed yet</p></div>
            ) : (
              <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {myServices.map(s => (
                  <div key={s._id} className="card p-4 gsap-anim">
                    <div className="flex justify-between items-start">
                      <div><span className="badge bg-purple-100 text-purple-700 text-xs mb-1">{s.category}</span>
                        <h3 className="font-semibold text-gray-900 dark:text-white">{s.skillTitle}</h3>
                        <p className="text-sm text-gray-500 line-clamp-2 mt-1">{s.description}</p></div>
                      <span className="text-primary-600 font-bold flex-shrink-0 ml-2">₹{s.price}</span>
                    </div>
                    <div className="mt-2"><span className="text-sm text-amber-500">{s.averageRating > 0 ? `⭐ ${s.averageRating.toFixed(1)}` : '—'}</span><span className="text-xs text-gray-400 ml-1">({s.totalReviews})</span></div>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'wishlist' && (
            user?.wishlist?.length === 0 ? (
              <div className="text-center py-16 card p-8"><div className="text-5xl mb-3">❤️</div><p className="text-lg font-semibold text-gray-600 dark:text-gray-400">Your wishlist is empty</p></div>
            ) : (
              <div className="card p-6">
                <p className="text-gray-600 dark:text-gray-400 mb-4">You have {user?.wishlist?.length} saved items.</p>
                <a href="/marketplace" className="btn-primary">Browse Marketplace →</a>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
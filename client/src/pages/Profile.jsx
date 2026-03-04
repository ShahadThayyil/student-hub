import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/authService';
import { getProducts } from '../services/productService';
import { getServices } from '../services/gigService';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';
import { 
  HiOutlineUser, 
  HiOutlineCube, 
  HiOutlineLightningBolt, 
  HiOutlineHeart, 
  HiOutlinePencil,
  HiOutlineLibrary,
  HiOutlineAcademicCap,
  HiOutlineIdentification
} from 'react-icons/hi';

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

  useEffect(() => {
    if (activeTab === 'listings') loadListings();
    if (activeTab === 'services') loadServices();
  }, [activeTab]);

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
      toast.success('Identity Updated');
    } catch { toast.error('Sync failed'); }
    setSaving(false);
  };

  const TABS = [
    { key: 'info', label: 'Identity', icon: <HiOutlineUser /> },
    { key: 'listings', label: 'Inventory', icon: <HiOutlineCube /> },
    { key: 'services', label: 'Services', icon: <HiOutlineLightningBolt /> },
    { key: 'wishlist', label: 'Wishlist', icon: <HiOutlineHeart /> },
  ];

  return (
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-6">
        
        {/* --- HERO PROFILE ISLAND --- */}
        <div className="bg-gray-950 rounded-[48px] p-8 md:p-12 mb-12 text-white relative overflow-hidden shadow-2xl shadow-gray-950/20">
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            <div className="relative group">
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-[32px] overflow-hidden border-4 border-white/10 p-1">
                <img 
                  src={preview || `https://ui-avatars.com/api/?name=${user?.name}&background=ffffff&color=000000&size=200`}
                  className="w-full h-full rounded-[26px] object-cover transition-transform group-hover:scale-110 duration-700" 
                  alt={user?.name} 
                />
              </div>
              {activeTab === 'info' && (
                <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary-600 text-white rounded-2xl flex items-center justify-center cursor-pointer shadow-xl hover:scale-110 transition-all border-4 border-gray-950">
                  <HiOutlinePencil className="text-lg" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </label>
              )}
            </div>

            <div className="text-center md:text-left space-y-4">
              <div>
                <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase italic">{user?.name}</h1>
                <p className="text-primary-400 font-bold uppercase tracking-widest text-[10px] mt-1">{user?.email}</p>
              </div>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-2">
                <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[9px] font-black uppercase tracking-widest border border-white/5">{user?.college}</span>
                <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[9px] font-black uppercase tracking-widest border border-white/5">{user?.department}</span>
                <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[9px] font-black uppercase tracking-widest border border-white/5">Year {user?.year}</span>
                {user?.role === 'admin' && (
                  <span className="px-3 py-1 bg-amber-500 text-gray-950 rounded-full text-[9px] font-black uppercase tracking-widest">Protocol Admin</span>
                )}
              </div>
            </div>
          </div>

          {/* Background Decorative Mesh */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/20 blur-[100px] rounded-full -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-600/10 blur-[80px] rounded-full -ml-10 -mb-10" />
        </div>

        {/* --- TAB NAVIGATION --- */}
        <div className="flex gap-2 mb-10 overflow-x-auto pb-4 scrollbar-hide">
          {TABS.map(t => (
            <button 
              key={t.key} 
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === t.key 
                  ? 'bg-gray-950 text-white shadow-xl shadow-gray-950/10 scale-105' 
                  : 'bg-gray-50 text-gray-400 hover:bg-gray-100 hover:text-gray-600'
              }`}
            >
              <span className="text-lg">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        {/* --- CONTENT AREA --- */}
        <div className="min-h-[400px] animate-in fade-in slide-in-from-bottom-4 duration-700">
          {activeTab === 'info' && (
            <form onSubmit={handleSave} className="max-w-2xl bg-gray-50 p-1 rounded-[40px] shadow-sm">
              <div className="bg-white p-8 md:p-12 rounded-[38px] border border-gray-100 space-y-8">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center text-xl">
                    <HiOutlineIdentification />
                  </div>
                  <h2 className="text-xl font-black text-gray-950 tracking-tighter uppercase italic">Update Credentials</h2>
                </div>

                <div className="space-y-6">
                  <div className="group">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 block px-1">Legal Name</label>
                    <input 
                      className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-primary-500/30 focus:ring-4 focus:ring-primary-500/5 outline-none transition-all font-medium text-sm" 
                      value={form.name} 
                      onChange={e => setForm(p => ({ ...p, name: e.target.value }))} 
                      required 
                    />
                  </div>

                  <div className="group">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 block px-1">Associated Institution</label>
                    <input 
                      className="w-full p-4 bg-gray-100 border border-gray-200 rounded-2xl font-bold text-gray-400 text-sm cursor-not-allowed" 
                      value={user?.college} 
                      disabled 
                    />
                    <p className="text-[9px] font-bold text-gray-400 mt-2 uppercase tracking-tighter ml-1">● Fixed Institution ID</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="group">
                      <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 px-1">
                        <HiOutlineLibrary /> Department
                      </label>
                      <select 
                        className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-primary-500/30 focus:ring-4 focus:ring-primary-500/5 outline-none transition-all font-bold text-sm appearance-none" 
                        value={form.department} 
                        onChange={e => setForm(p => ({ ...p, department: e.target.value }))}
                      >
                        {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>

                    <div className="group">
                      <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 px-1">
                        <HiOutlineAcademicCap /> Year of Study
                      </label>
                      <select 
                        className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-primary-500/30 focus:ring-4 focus:ring-primary-500/5 outline-none transition-all font-bold text-sm appearance-none" 
                        value={form.year} 
                        onChange={e => setForm(p => ({ ...p, year: e.target.value }))}
                      >
                        {[1,2,3,4,5].map(y => <option key={y} value={y}>{y}{y===1?'st':y===2?'nd':y===3?'rd':'th'} Year</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={saving} 
                  className="w-full py-5 bg-gray-950 text-white rounded-[24px] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-gray-950/20 hover:bg-primary-600 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  {saving ? 'Syncing...' : '💾 Save Protocol Update'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'listings' && (
            loadingContent ? <Loader /> : myProducts.length === 0 ? (
              <div className="text-center py-32 bg-gray-50 rounded-[40px] border-2 border-dashed border-gray-200">
                <div className="text-6xl mb-6 opacity-20 grayscale"><HiOutlineCube className="mx-auto" /></div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Inventory empty / List items in hub</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {myProducts.map(p => (
                  <div key={p._id} className="bg-white p-3 rounded-[32px] border border-gray-100 flex gap-4 hover:shadow-xl transition-all group">
                    <div className="w-28 h-28 rounded-3xl overflow-hidden flex-shrink-0">
                      <img src={p.images?.[0] || 'https://placehold.co/200x200/f8fafc/94a3b8?text=Product'} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-700" alt={p.title} />
                    </div>
                    <div className="flex-1 py-2 flex flex-col justify-between min-w-0">
                      <div>
                        <p className="font-black text-gray-950 text-sm uppercase tracking-tight truncate">{p.title}</p>
                        <p className="text-primary-600 font-black text-lg tracking-tighter mt-0.5">₹{p.price}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest ${p.isAvailable ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>
                          {p.isAvailable ? 'Active' : 'Sold'}
                        </span>
                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">👁 {p.views} Views</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'services' && (
            loadingContent ? <Loader /> : myServices.length === 0 ? (
              <div className="text-center py-32 bg-gray-50 rounded-[40px] border-2 border-dashed border-gray-200">
                <div className="text-6xl mb-6 opacity-20 grayscale"><HiOutlineLightningBolt className="mx-auto" /></div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Service Node Inactive / Offer a skill</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {myServices.map(s => (
                  <div key={s._id} className="bg-white p-6 rounded-[32px] border border-gray-100 hover:shadow-xl transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <span className="px-3 py-1 bg-violet-50 text-violet-600 rounded-xl text-[9px] font-black uppercase tracking-widest border border-violet-100">{s.category}</span>
                      <span className="text-primary-600 font-black text-xl tracking-tighter">₹{s.price}</span>
                    </div>
                    <h3 className="font-black text-gray-950 text-sm uppercase tracking-tight leading-tight">{s.skillTitle}</h3>
                    <p className="text-xs font-medium text-gray-500 line-clamp-2 mt-2 leading-relaxed">{s.description}</p>
                    <div className="mt-5 pt-4 border-t border-gray-50 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                        <span>⭐ {s.averageRating > 0 ? s.averageRating.toFixed(1) : 'New'}</span>
                        <span className="text-[10px] text-gray-300 ml-1">({s.totalReviews})</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'wishlist' && (
            <div className="text-center py-32 bg-gray-50 rounded-[40px] border border-gray-100 flex flex-col items-center gap-6">
              <div className="w-20 h-20 bg-white rounded-[32px] flex items-center justify-center text-primary-600 text-3xl shadow-sm">
                <HiOutlineHeart />
              </div>
              <div>
                <p className="text-sm font-black text-gray-950 uppercase tracking-widest">Saved Protocols</p>
                <p className="text-xs font-medium text-gray-500 mt-2 italic px-6">You currently have {user?.wishlist?.length || 0} items stored in your local interest buffer.</p>
              </div>
              <a href="/marketplace" className="px-8 py-4 bg-gray-950 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-primary-600 transition-all shadow-xl shadow-gray-900/10">
                Browse Marketplace Hub
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
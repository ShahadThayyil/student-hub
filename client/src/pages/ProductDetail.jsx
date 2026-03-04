import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProduct, deleteProduct, reportProduct } from '../services/productService';
import { getOrCreateConversation } from '../services/chatService';
import { useAuth } from '../context/AuthContext';
import { toggleWishlist } from '../services/authService';
import Loader from '../components/common/Loader';
import { fadeInLeft, fadeInRight } from '../animations/gsap';
import { 
  HiHeart, 
  HiOutlineHeart, 
  HiOutlineChatAlt2, 
  HiOutlineShieldCheck,
  HiOutlineFlag,
  HiOutlineEye,
  HiOutlineCalendar,
  HiOutlineChevronRight,
  HiOutlinePencilAlt,
  HiOutlineTrash
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const conditionColors = {
  'New': 'bg-emerald-50 text-emerald-600', 
  'Like New': 'bg-blue-50 text-blue-600',
  'Good': 'bg-amber-50 text-amber-600', 
  'Fair': 'bg-orange-50 text-orange-600', 
  'Poor': 'bg-red-50 text-red-600',
};

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, updateUser } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const leftRef = useRef();
  const rightRef = useRef();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await getProduct(id);
        setProduct(data);
      } catch { 
        toast.error('Product not found'); 
        navigate('/marketplace'); 
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id, navigate]);



  const isOwner = user?._id === product?.seller?._id || user?._id === product?.seller;
  const isWishlisted = user?.wishlist?.includes(product?._id);

  const handleWishlist = async () => {
    if (!isAuthenticated) return navigate('/login');
    try {
      const { data } = await toggleWishlist(product._id);
      updateUser({ wishlist: data.wishlist });
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    } catch { toast.error('Failed to update wishlist'); }
  };

  const handleChat = async () => {
    if (!isAuthenticated) return navigate('/login');
    setChatLoading(true);
    try {
      const sellerId = product.seller._id || product.seller;
      await getOrCreateConversation(sellerId);
      navigate('/chat');
    } catch { toast.error('Failed to open chat'); }
    setChatLoading(false);
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try { 
      await deleteProduct(product._id); 
      toast.success('Listing deleted'); 
      navigate('/marketplace'); 
    } catch { toast.error('Failed to delete'); }
  };

  const handleReport = async () => {
    if (!reportReason.trim()) return toast.error('Please provide a reason');
    try {
      await reportProduct(product._id, reportReason);
      toast.success('Product reported. Our team will review it.');
      setShowReportModal(false);
    } catch { toast.error('Failed to report'); }
  };

  if (loading) return <Loader fullScreen />;
  if (!product) return null;

  return (
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* --- MINIMAL BREADCRUMBS --- */}
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-10">
          <Link to="/marketplace" className="hover:text-primary-600 transition-colors">Marketplace</Link>
          <HiOutlineChevronRight className="text-xs" />
          <span>{product.category}</span>
          <HiOutlineChevronRight className="text-xs" />
          <span className="text-gray-950 truncate max-w-[200px]">{product.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* --- LEFT: IMAGE GALLERY (7 COLS) --- */}
          <div ref={leftRef} className="lg:col-span-7 space-y-6">
            <div className="aspect-[4/3] bg-gray-50 rounded-[40px] overflow-hidden border border-gray-100 shadow-sm relative group">
              <img 
                src={product.images?.[activeImage] || 'https://placehold.co/800x600/f8fafc/94a3b8?text=Product'}
                alt={product.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
              />
              {!product.isAvailable && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                  <span className="px-8 py-3 bg-red-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl">Sold Out</span>
                </div>
              )}
            </div>
            
            {product.images?.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {product.images.map((img, i) => (
                  <button 
                    key={i} 
                    onClick={() => setActiveImage(i)}
                    className={`flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all duration-300 ${activeImage === i ? 'border-primary-600 p-1' : 'border-transparent opacity-40 hover:opacity-100'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover rounded-xl" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* --- RIGHT: CONTENT & CTA (5 COLS) --- */}
          <div ref={rightRef} className="lg:col-span-5 space-y-10">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${conditionColors[product.condition]}`}>
                  {product.condition}
                </span>
                <span className="px-4 py-1.5 bg-gray-50 text-gray-500 rounded-xl text-[10px] font-black uppercase tracking-widest">
                  {product.category}
                </span>
              </div>
              
              <div className="flex justify-between items-start gap-4">
                <h1 className="text-4xl md:text-5xl font-black text-gray-950 tracking-tighter leading-[0.9]">
                  {product.title}
                </h1>
                <button 
                  onClick={handleWishlist} 
                  className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center hover:bg-primary-50 transition-all active:scale-90"
                >
                  {isWishlisted ? <HiHeart className="text-red-500 text-2xl" /> : <HiOutlineHeart className="text-gray-400 text-2xl" />}
                </button>
              </div>
              
              <p className="text-5xl font-black text-primary-600 tracking-tighter">₹{product.price}</p>
            </div>

            {/* Description Island */}
            <div className="bg-gray-50/50 rounded-[32px] p-8 border border-gray-100 space-y-4">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Product Intelligence</h3>
              <p className="text-gray-600 font-medium leading-relaxed whitespace-pre-line text-sm">
                {product.description}
              </p>
            </div>

            {/* Seller Island */}
            <div className="flex items-center justify-between p-6 bg-white border border-gray-100 rounded-[32px] shadow-sm">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img 
                    src={product.seller?.profileImage || `https://ui-avatars.com/api/?name=${product.seller?.name}&background=3b82f6&color=fff`}
                    className="w-14 h-14 rounded-2xl object-cover" 
                    alt={product.seller?.name} 
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-4 border-white rounded-full"></div>
                </div>
                <div>
                  <p className="font-black text-gray-950 text-sm uppercase tracking-tight">{product.seller?.name}</p>
                  <p className="text-[10px] font-bold text-primary-500 uppercase tracking-widest">{product.seller?.college}</p>
                </div>
              </div>
              <div className="hidden sm:block">
                 <HiOutlineShieldCheck className="text-3xl text-gray-200" />
              </div>
            </div>

            {/* Metadata */}
            <div className="flex items-center gap-6 px-4">
              <div className="flex items-center gap-2 text-gray-400">
                <HiOutlineEye />
                <span className="text-[10px] font-bold uppercase">{product.views} views</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <HiOutlineCalendar />
                <span className="text-[10px] font-bold uppercase">{new Date(product.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-6">
              {isOwner ? (
                <div className="flex gap-4">
                  <Link 
                    to="/dashboard" 
                    className="flex-1 flex items-center justify-center gap-2 py-5 bg-gray-950 text-white rounded-3xl font-black text-sm uppercase tracking-widest hover:bg-primary-600 transition-all active:scale-95 shadow-xl shadow-gray-900/10"
                  >
                    <HiOutlinePencilAlt className="text-lg" /> Edit
                  </Link>
                  <button 
                    onClick={handleDelete} 
                    className="flex-1 flex items-center justify-center gap-2 py-5 bg-red-50 text-red-500 rounded-3xl font-black text-sm uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all active:scale-95"
                  >
                    <HiOutlineTrash className="text-lg" /> Delete
                  </button>
                </div>
              ) : (
                <div className="flex gap-4">
                  <button 
                    onClick={handleChat} 
                    disabled={chatLoading} 
                    className="flex-1 py-5 bg-primary-600 text-white rounded-3xl font-black text-sm uppercase tracking-widest shadow-xl shadow-primary-500/20 hover:bg-primary-700 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {chatLoading ? 'Syncing...' : '💬 Open Chat'}
                  </button>
                  <button 
                    onClick={() => setShowReportModal(true)} 
                    className="w-20 py-5 bg-gray-50 text-gray-400 rounded-3xl flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all border border-gray-100"
                  >
                    <HiOutlineFlag className="text-xl" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* --- MINIMAL MODAL --- */}
      {showReportModal && (
        <div className="fixed inset-0 bg-gray-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] p-10 w-full max-w-md shadow-2xl border border-gray-100" onClick={e => e.stopPropagation()}>
            <h3 className="text-2xl font-black text-gray-950 tracking-tighter mb-6">Report Intelligence</h3>
            <textarea 
              rows={4} 
              className="w-full p-5 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all resize-none mb-6" 
              placeholder="Why should our team review this?"
              value={reportReason} 
              onChange={e => setReportReason(e.target.value)} 
            />
            <div className="flex gap-4">
              <button onClick={() => setShowReportModal(false)} className="flex-1 py-4 font-bold text-gray-400 text-sm uppercase tracking-widest">Cancel</button>
              <button onClick={handleReport} className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-red-500/20 hover:bg-red-600 active:scale-95 transition-all">Report</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
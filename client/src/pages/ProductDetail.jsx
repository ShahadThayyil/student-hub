import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProduct, deleteProduct, reportProduct } from '../services/productService';
import { getOrCreateConversation } from '../services/chatService';
import { useAuth } from '../context/AuthContext';
import { toggleWishlist } from '../services/authService';
import Loader from '../components/common/Loader';
import { fadeInLeft, fadeInRight } from '../animations/gsap';
import toast from 'react-hot-toast';

const conditionColors = {
  'New': 'bg-green-100 text-green-700', 'Like New': 'bg-blue-100 text-blue-700',
  'Good': 'bg-yellow-100 text-yellow-700', 'Fair': 'bg-orange-100 text-orange-700', 'Poor': 'bg-red-100 text-red-700',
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
      } catch { toast.error('Product not found'); navigate('/marketplace'); }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (!loading && product) { fadeInLeft(leftRef.current); fadeInRight(rightRef.current); }
  }, [loading, product]);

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
      await getOrCreateConversation(product.seller._id || product.seller);
      navigate('/chat');
    } catch { toast.error('Failed to open chat'); }
    setChatLoading(false);
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try { await deleteProduct(product._id); toast.success('Listing deleted'); navigate('/marketplace'); }
    catch { toast.error('Failed to delete'); }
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link to="/marketplace" className="hover:text-primary-600">Marketplace</Link>
          <span>›</span><span>{product.category}</span><span>›</span>
          <span className="text-gray-900 dark:text-white truncate max-w-xs">{product.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div ref={leftRef} className="gsap-anim">
            <div className="card overflow-hidden mb-3">
              <img src={product.images?.[activeImage] || 'https://placehold.co/600x400/e2e8f0/94a3b8?text=No+Image'}
                alt={product.title} className="w-full h-80 md:h-96 object-cover" />
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImage(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${activeImage === i ? 'border-primary-500' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div ref={rightRef} className="gsap-anim space-y-5">
            <div>
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white leading-tight">{product.title}</h1>
                <button onClick={handleWishlist} className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center hover:scale-110 transition-transform text-xl">
                  {isWishlisted ? '❤️' : '🤍'}
                </button>
              </div>
              <p className="text-4xl font-extrabold text-primary-600 dark:text-primary-400 mt-2">₹{product.price}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="badge bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">{product.category}</span>
              <span className={`badge ${conditionColors[product.condition]}`}>{product.condition}</span>
              {!product.isAvailable && <span className="badge bg-red-100 text-red-700">Sold</span>}
            </div>

            <div className="card p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">{product.description}</p>
            </div>

            <div className="card p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Seller</h3>
              <div className="flex items-center gap-3">
                <img src={product.seller?.profileImage || `https://ui-avatars.com/api/?name=${product.seller?.name}&background=3b82f6&color=fff`}
                  className="w-12 h-12 rounded-full object-cover" alt={product.seller?.name} />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{product.seller?.name}</p>
                  <p className="text-sm text-gray-500">{product.seller?.college}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span>👁 {product.views} views</span><span>·</span>
              <span>📅 {new Date(product.createdAt).toLocaleDateString()}</span>
            </div>

            {isOwner ? (
              <div className="flex gap-3">
                <Link to="/dashboard" className="btn-secondary flex-1 text-center">✏️ Edit</Link>
                <button onClick={handleDelete} className="btn-danger flex-1">🗑️ Delete</button>
              </div>
            ) : (
              <div className="flex gap-3">
                <button onClick={handleChat} disabled={chatLoading} className="btn-primary flex-1">
                  {chatLoading ? 'Opening...' : '💬 Chat with Seller'}
                </button>
                <button onClick={() => setShowReportModal(true)} className="btn-secondary px-4">🚨</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showReportModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowReportModal(false)}>
          <div className="card p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Report Listing</h3>
            <textarea rows={4} className="input resize-none mb-4" placeholder="Describe why you're reporting this listing..."
              value={reportReason} onChange={e => setReportReason(e.target.value)} />
            <div className="flex gap-3">
              <button onClick={() => setShowReportModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleReport} className="btn-danger flex-1">Submit Report</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
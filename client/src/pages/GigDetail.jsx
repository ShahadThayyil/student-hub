import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getService, addReview, deleteService } from '../services/gigService';
import { getOrCreateConversation } from '../services/chatService';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';
import { 
  HiStar, 
  HiOutlineStar, 
  HiOutlineChatAlt2, 
  HiOutlineShieldCheck,
  HiOutlinePencilAlt,
  HiOutlineTrash,
  HiOutlineChevronRight,
  HiOutlineBriefcase,
  HiOutlineClock
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const StarRating = ({ rating, onRate, interactive = false }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map(star => (
      <button key={star} type="button" onClick={() => interactive && onRate?.(star)}
        className={`text-xl transition-all duration-300 ${interactive ? 'hover:scale-125 cursor-pointer text-violet-500' : 'cursor-default text-violet-400'}`}>
        {star <= rating ? <HiStar /> : <HiOutlineStar className="text-gray-300" />}
      </button>
    ))}
  </div>
);

const GigDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePortfolio, setActivePortfolio] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [reviewLoading, setReviewLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    const fetchService = async () => {
      try {
        const { data } = await getService(id);
        setService(data);
      } catch { 
        toast.error('Service not found'); 
        navigate('/gigs'); 
      }
      setLoading(false);
    };
    fetchService();
  }, [id, navigate]);

  const isOwner = user?._id === service?.provider?._id;
  const alreadyReviewed = service?.reviews?.some(r => r.reviewer?._id === user?._id || r.reviewer === user?._id);

  const handleChat = async () => {
    if (!isAuthenticated) return navigate('/login');
    setChatLoading(true);
    try { 
      await getOrCreateConversation(service.provider._id); 
      navigate('/chat'); 
    } catch { 
      toast.error('Failed to open chat'); 
    }
    setChatLoading(false);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this service listing?')) return;
    try { 
      await deleteService(service._id); 
      toast.success('Service deleted'); 
      navigate('/gigs'); 
    } catch { 
      toast.error('Failed to delete'); 
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!review.comment.trim()) return toast.error('Please write a comment');
    setReviewLoading(true);
    try {
      const { data } = await addReview(service._id, review);
      setService(data);
      setShowReviewForm(false);
      setReview({ rating: 5, comment: '' });
      toast.success('Review submitted!');
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Failed to submit review'); 
    }
    setReviewLoading(false);
  };

  if (loading) return <Loader fullScreen />;
  if (!service) return null;

  return (
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* --- MINIMAL BREADCRUMBS --- */}
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-10">
          <Link to="/gigs" className="hover:text-violet-600 transition-colors">Student Gigs</Link>
          <HiOutlineChevronRight className="text-xs" />
          <span>{service.category}</span>
          <HiOutlineChevronRight className="text-xs" />
          <span className="text-gray-950 truncate max-w-[200px]">{service.skillTitle}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* --- LEFT: SERVICE INTEL (7 COLS) --- */}
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="px-4 py-1.5 bg-violet-50 text-violet-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-violet-100">
                  {service.category}
                </span>
                {service.averageRating > 0 && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-gray-50 rounded-xl border border-gray-100">
                    <HiStar className="text-violet-500 text-xs" />
                    <span className="text-[10px] font-black text-gray-900">{service.averageRating.toFixed(1)}</span>
                  </div>
                )}
              </div>
              
              <h1 className="text-4xl md:text-6xl font-black text-gray-950 tracking-tighter leading-[0.9]">
                {service.skillTitle}
              </h1>
              
              <p className="text-5xl font-black text-violet-600 tracking-tighter">₹{service.price}</p>
            </div>

            {/* Description Island */}
            <div className="bg-gray-50/50 rounded-[32px] p-8 border border-gray-100 space-y-4">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Service Protocol</h3>
              <p className="text-gray-600 font-medium leading-relaxed whitespace-pre-line text-sm">
                {service.description}
              </p>
              {service.experience && (
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <div className="flex items-center gap-2 text-violet-600 mb-2">
                     <HiOutlineBriefcase className="text-lg" />
                     <span className="text-[10px] font-black uppercase tracking-widest">Experience Record</span>
                  </div>
                  <p className="text-sm font-bold text-gray-900 leading-relaxed">{service.experience}</p>
                </div>
              )}
            </div>

            {/* Portfolio Island */}
            {service.portfolio?.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] px-1">Proof of Work</h3>
                <div className="bg-white rounded-[40px] p-4 border border-gray-100 shadow-sm">
                  <img 
                    src={service.portfolio[activePortfolio]} 
                    alt="portfolio" 
                    className="w-full aspect-video object-cover rounded-[32px] mb-4 shadow-inner bg-gray-50" 
                  />
                  {service.portfolio.length > 1 && (
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide px-2">
                      {service.portfolio.map((img, i) => (
                        <button key={i} onClick={() => setActivePortfolio(i)}
                          className={`flex-shrink-0 w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all duration-300 ${activePortfolio === i ? 'border-violet-600 p-1 scale-105' : 'border-transparent opacity-40 hover:opacity-100'}`}>
                          <img src={img} alt="" className="w-full h-full object-cover rounded-xl" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Reviews Island */}
            <div className="space-y-6">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Community Feedback ({service.totalReviews})</h3>
                {isAuthenticated && !isOwner && !alreadyReviewed && (
                  <button onClick={() => setShowReviewForm(p => !p)} className="text-[10px] font-black uppercase tracking-widest text-violet-600 hover:text-violet-700 transition-colors">
                    {showReviewForm ? 'Cancel Entry' : '+ Log Review'}
                  </button>
                )}
              </div>

              {showReviewForm && (
                <form onSubmit={handleReviewSubmit} className="bg-violet-50/50 rounded-[32px] p-8 border border-violet-100 animate-in fade-in zoom-in-95 duration-300">
                  <div className="mb-6">
                    <label className="text-[10px] font-black uppercase tracking-widest text-violet-700 mb-3 block">Rating Level</label>
                    <StarRating rating={review.rating} onRate={r => setReview(p => ({ ...p, rating: r }))} interactive />
                  </div>
                  <div className="mb-6">
                    <label className="text-[10px] font-black uppercase tracking-widest text-violet-700 mb-3 block">Comments</label>
                    <textarea rows={3} className="w-full p-5 bg-white border border-violet-100 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 outline-none transition-all resize-none" placeholder="Detail your experience..."
                      value={review.comment} onChange={e => setReview(p => ({ ...p, comment: e.target.value }))} required />
                  </div>
                  <button type="submit" disabled={reviewLoading} className="w-full py-4 bg-violet-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-violet-500/20 hover:bg-violet-700 transition-all active:scale-95">
                    {reviewLoading ? 'Processing...' : 'Submit to Ledger'}
                  </button>
                </form>
              )}

              <div className="space-y-4">
                {service.reviews?.length === 0 ? (
                  <div className="py-20 text-center bg-gray-50 rounded-[40px] border border-dashed border-gray-200">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No review history available</p>
                  </div>
                ) : (
                  service.reviews.map((r, i) => (
                    <div key={i} className="p-6 bg-white border border-gray-100 rounded-[32px] shadow-sm flex flex-col sm:flex-row gap-4 items-start">
                      <img src={r.reviewer?.profileImage || `https://ui-avatars.com/api/?name=${r.reviewer?.name}&background=8b5cf6&color=fff`}
                        className="w-12 h-12 rounded-2xl object-cover shadow-sm" alt={r.reviewer?.name} />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-black text-gray-950 text-xs uppercase tracking-tight">{r.reviewer?.name || 'Anonymous'}</p>
                            <StarRating rating={r.rating} />
                          </div>
                          <span className="text-[9px] font-bold text-gray-400 uppercase">{new Date(r.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-gray-600 font-medium leading-relaxed">{r.comment}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* --- RIGHT: PROVIDER & ACTIONS (5 COLS) --- */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-6">
              <div className="bg-gray-50/50 rounded-[40px] p-8 border border-gray-100 text-center space-y-6">
                <div>
                  <div className="relative inline-block">
                    <img src={service.provider?.profileImage || `https://ui-avatars.com/api/?name=${service.provider?.name}&background=8b5cf6&color=fff&size=80`}
                      className="w-24 h-24 rounded-[32px] object-cover mx-auto mb-4 border-4 border-white shadow-xl" alt={service.provider?.name} />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 border-4 border-white rounded-full shadow-sm"></div>
                  </div>
                  <h3 className="font-black text-gray-950 text-xl tracking-tighter uppercase">{service.provider?.name}</h3>
                  <p className="text-[10px] font-black text-violet-600 uppercase tracking-widest mt-1">{service.provider?.college}</p>
                  <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tight mt-1">{service.provider?.department}</p>
                </div>

                <div className="space-y-3 pt-6 border-t border-gray-100">
                  <div className="flex justify-between items-center py-1">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Rate</span>
                    <span className="text-xl font-black text-gray-950 tracking-tighter">₹{service.price}</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Reputation</span>
                    <span className="text-xs font-bold text-gray-950">{service.averageRating > 0 ? `${service.averageRating.toFixed(1)} / 5.0` : 'New Provider'}</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Since</span>
                    <div className="flex items-center gap-1 text-gray-950 text-xs font-bold uppercase tracking-tight">
                       <HiOutlineClock />
                       {new Date(service.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                </div>

                {isOwner ? (
                  <div className="flex gap-3">
                    <Link to="/dashboard" className="flex-1 py-4 bg-gray-950 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-violet-600 transition-all">
                      <HiOutlinePencilAlt /> Edit
                    </Link>
                    <button onClick={handleDelete} className="flex-1 py-4 bg-red-50 text-red-500 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-500 hover:text-white transition-all">
                      <HiOutlineTrash /> Delete
                    </button>
                  </div>
                ) : (
                  <button onClick={handleChat} disabled={chatLoading} className="w-full py-5 bg-violet-600 text-white rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl shadow-violet-500/20 flex items-center justify-center gap-3 hover:bg-violet-700 transition-all active:scale-95 disabled:opacity-50">
                    <HiOutlineChatAlt2 className="text-xl" />
                    {chatLoading ? 'Syncing...' : 'Connect with Provider'}
                  </button>
                )}
              </div>

              <div className="p-6 bg-white border border-gray-100 rounded-[32px] flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-xl shadow-inner">
                  <HiOutlineShieldCheck />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Student Secured</p>
                  <p className="text-[9px] font-bold text-gray-400 leading-tight">Payment is handled directly between peers. Trade with trust.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GigDetail;
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getService, addReview, deleteService } from '../services/gigService';
import { getOrCreateConversation } from '../services/chatService';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';
import { fadeInLeft, fadeInRight, staggerCards } from '../animations/gsap';
import toast from 'react-hot-toast';

const StarRating = ({ rating, onRate, interactive = false }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map(star => (
      <button key={star} type="button" onClick={() => interactive && onRate?.(star)}
        className={`text-2xl transition-transform ${interactive ? 'hover:scale-125 cursor-pointer' : 'cursor-default'}`}>
        {star <= rating ? '⭐' : '☆'}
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
  const leftRef = useRef();
  const rightRef = useRef();
  const reviewsRef = useRef();

  useEffect(() => {
    const fetchService = async () => {
      try {
        const { data } = await getService(id);
        setService(data);
      } catch { toast.error('Service not found'); navigate('/gigs'); }
      setLoading(false);
    };
    fetchService();
  }, [id]);

//   useEffect(() => {
//     if (!loading && service) {
//       fadeInLeft(leftRef.current);
//       fadeInRight(rightRef.current);
//       if (reviewsRef.current?.children.length) staggerCards(reviewsRef.current.children, 0.2);
//     }
//   }, [loading, service]);

  const isOwner = user?._id === service?.provider?._id;
  const alreadyReviewed = service?.reviews?.some(r => r.reviewer?._id === user?._id || r.reviewer === user?._id);

  const handleChat = async () => {
    if (!isAuthenticated) return navigate('/login');
    setChatLoading(true);
    try { await getOrCreateConversation(service.provider._id); navigate('/chat'); }
    catch { toast.error('Failed to open chat'); }
    setChatLoading(false);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this service listing?')) return;
    try { await deleteService(service._id); toast.success('Service deleted'); navigate('/gigs'); }
    catch { toast.error('Failed to delete'); }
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
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit review'); }
    setReviewLoading(false);
  };

  if (loading) return <Loader fullScreen />;
  if (!service) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div ref={leftRef} className="lg:col-span-2 space-y-6 gsap-anim">
            <div className="card p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className="badge bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 mb-2">{service.category}</span>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{service.skillTitle}</h1>
                </div>
                <p className="text-3xl font-extrabold text-primary-600 dark:text-primary-400 flex-shrink-0">₹{service.price}</p>
              </div>
              {service.averageRating > 0 && (
                <div className="flex items-center gap-2 mb-4">
                  <StarRating rating={Math.round(service.averageRating)} />
                  <span className="font-semibold">{service.averageRating.toFixed(1)}</span>
                  <span className="text-sm text-gray-500">({service.totalReviews} reviews)</span>
                </div>
              )}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">{service.description}</p>
              {service.experience && (
                <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
                  <p className="text-sm text-amber-800 dark:text-amber-300"><span className="font-semibold">Experience: </span>{service.experience}</p>
                </div>
              )}
            </div>

            {service.portfolio?.length > 0 && (
              <div className="card p-6">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Portfolio</h2>
                <img src={service.portfolio[activePortfolio]} alt="portfolio" className="w-full h-64 object-cover rounded-xl mb-3" />
                {service.portfolio.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto">
                    {service.portfolio.map((img, i) => (
                      <button key={i} onClick={() => setActivePortfolio(i)}
                        className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${activePortfolio === i ? 'border-primary-500' : 'border-transparent opacity-60'}`}>
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Reviews ({service.totalReviews})</h2>
                {isAuthenticated && !isOwner && !alreadyReviewed && (
                  <button onClick={() => setShowReviewForm(p => !p)} className="btn-secondary text-sm py-2">✍️ Write Review</button>
                )}
              </div>

              {showReviewForm && (
                <form onSubmit={handleReviewSubmit} className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="mb-3"><label className="label">Your Rating</label>
                    <StarRating rating={review.rating} onRate={r => setReview(p => ({ ...p, rating: r }))} interactive /></div>
                  <div className="mb-3"><label className="label">Your Review</label>
                    <textarea rows={3} className="input resize-none" placeholder="Share your experience..."
                      value={review.comment} onChange={e => setReview(p => ({ ...p, comment: e.target.value }))} required /></div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setShowReviewForm(false)} className="btn-secondary flex-1 text-sm">Cancel</button>
                    <button type="submit" disabled={reviewLoading} className="btn-primary flex-1 text-sm">{reviewLoading ? 'Submitting...' : 'Submit'}</button>
                  </div>
                </form>
              )}

              {service.reviews?.length === 0 ? (
                <div className="text-center py-8 text-gray-400"><div className="text-4xl mb-2">⭐</div><p>No reviews yet.</p></div>
              ) : (
                <div ref={reviewsRef} className="space-y-4">
                  {service.reviews.map((r, i) => (
                    <div key={i} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl gsap-anim">
                      <div className="flex items-center gap-3 mb-2">
                        <img src={r.reviewer?.profileImage || `https://ui-avatars.com/api/?name=${r.reviewer?.name}&background=8b5cf6&color=fff`}
                          className="w-9 h-9 rounded-full object-cover" alt={r.reviewer?.name} />
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white text-sm">{r.reviewer?.name || 'Anonymous'}</p>
                          <StarRating rating={r.rating} />
                        </div>
                        <span className="ml-auto text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div ref={rightRef} className="space-y-6 gsap-anim">
            <div className="card p-6 sticky top-24">
              <div className="text-center mb-6">
                <img src={service.provider?.profileImage || `https://ui-avatars.com/api/?name=${service.provider?.name}&background=8b5cf6&color=fff&size=80`}
                  className="w-20 h-20 rounded-2xl object-cover mx-auto mb-3 border-2 border-purple-200" alt={service.provider?.name} />
                <h3 className="font-bold text-gray-900 dark:text-white text-lg">{service.provider?.name}</h3>
                <p className="text-sm text-gray-500">{service.provider?.college}</p>
                <p className="text-xs text-gray-400">{service.provider?.department}</p>
              </div>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-sm text-gray-500">Service Price</span>
                  <span className="font-bold text-primary-600 dark:text-primary-400">₹{service.price}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-sm text-gray-500">Rating</span>
                  <span className="font-semibold">{service.averageRating > 0 ? `${service.averageRating.toFixed(1)} ⭐` : 'No ratings yet'}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-gray-500">Posted</span>
                  <span className="text-sm">{new Date(service.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              {isOwner
                ? <button onClick={handleDelete} className="btn-danger w-full">🗑️ Delete Service</button>
                : <button onClick={handleChat} disabled={chatLoading} className="btn-primary w-full py-3">{chatLoading ? 'Opening Chat...' : '💬 Contact Provider'}</button>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GigDetail;
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { getOrCreateConversation } from '../services/chatService'; // Added chat service
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';
import { fadeInLeft, fadeInRight } from '../animations/gsap';
import toast from 'react-hot-toast';

const RentalDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [rental, setRental] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [chatLoading, setChatLoading] = useState(false); // Added chat loading state
  
  const leftRef = useRef();
  const rightRef = useRef();

  useEffect(() => {
    const fetchRental = async () => {
      try {
        const { data } = await api.get(`/rentals/${id}`);
        setRental(data);
      } catch {
        toast.error('Rental item not found');
        navigate('/rentals');
      }
      setLoading(false);
    };
    fetchRental();
  }, [id, navigate]);

  useEffect(() => {
    if (!loading && rental) {
      fadeInLeft(leftRef.current);
      fadeInRight(rightRef.current);
    }
  }, [loading, rental]);

  const isOwner = user?._id === rental?.owner?._id || user?._id === rental?.owner;

  // New Chat Handler to match ProductDetail logic
  const handleChat = async () => {
    if (!isAuthenticated) return navigate('/login');
    setChatLoading(true);
    try {
      // Ensure we pass the owner's ID
      await getOrCreateConversation(rental.owner._id || rental.owner);
      navigate('/chat');
    } catch {
      toast.error('Failed to open chat');
    }
    setChatLoading(false);
  };

  if (loading) return <Loader fullScreen />;
  if (!rental) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link to="/rentals" className="hover:text-primary-600">Rentals</Link>
          <span>›</span><span>{rental.category}</span><span>›</span>
          <span className="text-gray-900 dark:text-white truncate max-w-xs">{rental.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left: Images */}
          <div ref={leftRef} className="gsap-anim">
            <div className="card overflow-hidden mb-3 relative">
              <img 
                src={rental.images?.[activeImage] || 'https://placehold.co/600x400'} 
                alt={rental.title} 
                className="w-full h-80 md:h-96 object-cover" 
              />
              <span className={`absolute top-4 right-4 badge ${rental.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {rental.isAvailable ? 'Available' : 'Rented'}
              </span>
            </div>
            {rental.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {rental.images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImage(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${activeImage === i ? 'border-primary-500' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info */}
          <div ref={rightRef} className="gsap-anim space-y-5">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white leading-tight">{rental.title}</h1>
              <div className="flex items-baseline gap-4 mt-2">
                <p className="text-4xl font-extrabold text-primary-600 dark:text-primary-400">₹{rental.pricePerDay}<span className="text-sm font-normal text-gray-500"> /day</span></p>
                {rental.pricePerWeek && (
                   <p className="text-xl font-bold text-secondary-600">₹{rental.pricePerWeek}<span className="text-xs font-normal text-gray-500"> /week</span></p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="badge bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">{rental.category}</span>
              {rental.depositAmount > 0 && (
                <span className="badge bg-amber-100 text-amber-700">Deposit: ₹{rental.depositAmount}</span>
              )}
            </div>

            <div className="card p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">{rental.description}</p>
            </div>

            {/* Owner Section */}
            <div className="card p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Item Owner</h3>
              <div className="flex items-center gap-3">
                <img 
                  src={rental.owner?.profileImage || `https://ui-avatars.com/api/?name=${rental.owner?.name}&background=3b82f6&color=fff`} 
                  className="w-12 h-12 rounded-full object-cover" alt={rental.owner?.name} 
                />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{rental.owner?.name}</p>
                  <p className="text-sm text-gray-500">{rental.owner?.college} • {rental.owner?.department}</p>
                </div>
              </div>
            </div>

            {/* Actions: Replaced Modal Trigger with handleChat */}
            <div className="pt-4">
              {isOwner ? (
                <Link to="/dashboard" className="btn-secondary w-full inline-block text-center py-3">
                  ✏️ Manage Listing in Dashboard
                </Link>
              ) : (
                <button 
                  onClick={handleChat}
                  disabled={chatLoading || !rental.isAvailable}
                  className="btn-primary w-full py-4 text-lg shadow-lg shadow-primary-500/20 disabled:opacity-50"
                >
                  {chatLoading ? 'Opening Chat...' : rental.isAvailable ? '💬 Chat with Owner' : 'Currently Unavailable'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RentalDetail;
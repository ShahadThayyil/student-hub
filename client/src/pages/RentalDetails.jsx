import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { getOrCreateConversation } from '../services/chatService';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';
import { 
  HiOutlineChatAlt2, 
  HiOutlineShieldCheck,
  HiOutlineCalendar,
  HiOutlineChevronRight,
  HiOutlinePencilAlt,
  HiOutlineCurrencyRupee,
  HiOutlineCube
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const RentalDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [rental, setRental] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [chatLoading, setChatLoading] = useState(false);
  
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

  const isOwner = user?._id === rental?.owner?._id || user?._id === rental?.owner;

  const handleChat = async () => {
    if (!isAuthenticated) return navigate('/login');
    setChatLoading(true);
    try {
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
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* --- MINIMAL BREADCRUMBS --- */}
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-10">
          <Link to="/rentals" className="hover:text-emerald-600 transition-colors">Rentals</Link>
          <HiOutlineChevronRight className="text-xs" />
          <span>{rental.category}</span>
          <HiOutlineChevronRight className="text-xs" />
          <span className="text-gray-950 truncate max-w-[200px]">{rental.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* --- LEFT: IMAGE GALLERY (7 COLS) --- */}
          <div className="lg:col-span-7 space-y-6">
            <div className="aspect-[4/3] bg-gray-50 rounded-[40px] overflow-hidden border border-gray-100 shadow-sm relative group">
              <img 
                src={rental.images?.[activeImage] || 'https://placehold.co/800x600/f8fafc/94a3b8?text=Resource'}
                alt={rental.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
              />
              <div className="absolute top-6 right-6">
                <span className={`px-6 py-2 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl backdrop-blur-md border border-white/20 ${rental.isAvailable ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                  {rental.isAvailable ? 'Available Now' : 'Currently Rented'}
                </span>
              </div>
            </div>
            
            {rental.images?.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {rental.images.map((img, i) => (
                  <button 
                    key={i} 
                    onClick={() => setActiveImage(i)}
                    className={`flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all duration-300 ${activeImage === i ? 'border-emerald-600 p-1' : 'border-transparent opacity-40 hover:opacity-100'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover rounded-xl" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* --- RIGHT: CONTENT & INFO (5 COLS) --- */}
          <div className="lg:col-span-5 space-y-10">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                  {rental.category}
                </span>
                <span className="px-4 py-1.5 bg-gray-50 text-gray-500 rounded-xl text-[10px] font-black uppercase tracking-widest border border-gray-100">
                   ID: {rental._id.slice(-6)}
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-black text-gray-950 tracking-tighter leading-[0.9]">
                {rental.title}
              </h1>
              
              <div className="flex flex-col gap-1 pt-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-black text-emerald-600 tracking-tighter">₹{rental.pricePerDay}</span>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">/ Per Day</span>
                </div>
                {rental.pricePerWeek && (
                   <p className="text-sm font-bold text-emerald-400 tracking-tight italic">
                     Preferred Weekly Rate: ₹{rental.pricePerWeek}
                   </p>
                )}
              </div>
            </div>

            {/* Price & Deposit Island */}
            <div className="bg-gray-50/50 rounded-[32px] p-8 border border-gray-100 grid grid-cols-2 gap-6">
               <div className="space-y-1">
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Deposit Fee</p>
                 <p className="text-xl font-black text-gray-950">₹{rental.depositAmount || 0}</p>
               </div>
               <div className="space-y-1 border-l border-gray-200 pl-6">
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Verification</p>
                 <div className="flex items-center gap-1 text-emerald-600">
                    <HiOutlineShieldCheck className="text-lg" />
                    <span className="text-xs font-bold uppercase">Required</span>
                 </div>
               </div>
            </div>

            {/* Description Island */}
            <div className="space-y-3">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] px-1">Resource Details</h3>
              <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm">
                <p className="text-gray-600 font-medium leading-relaxed whitespace-pre-line text-sm">
                  {rental.description}
                </p>
              </div>
            </div>

            {/* Owner Island */}
            <div className="flex items-center justify-between p-6 bg-gray-50 border border-gray-100 rounded-[32px]">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img 
                    src={rental.owner?.profileImage || `https://ui-avatars.com/api/?name=${rental.owner?.name}&background=10b981&color=fff`}
                    className="w-14 h-14 rounded-2xl object-cover" 
                    alt={rental.owner?.name} 
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-4 border-white rounded-full"></div>
                </div>
                <div>
                  <p className="font-black text-gray-950 text-sm uppercase tracking-tight">{rental.owner?.name}</p>
                  <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">{rental.owner?.college}</p>
                </div>
              </div>
              <HiOutlineCube className="text-3xl text-gray-200" />
            </div>

            {/* Actions */}
            <div className="pt-6">
              {isOwner ? (
                <Link 
                  to="/dashboard" 
                  className="w-full flex items-center justify-center gap-3 py-5 bg-gray-950 text-white rounded-[24px] font-black text-sm uppercase tracking-widest hover:bg-emerald-600 transition-all active:scale-95 shadow-xl shadow-gray-900/10"
                >
                  <HiOutlinePencilAlt className="text-xl" /> Manage Resources
                </Link>
              ) : (
                <button 
                  onClick={handleChat} 
                  disabled={chatLoading || !rental.isAvailable} 
                  className="w-full py-5 bg-emerald-600 text-white rounded-[24px] font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {chatLoading ? (
                    'Initializing Session...'
                  ) : (
                    <>
                      <HiOutlineChatAlt2 className="text-xl" /> 
                      {rental.isAvailable ? 'Connect with Owner' : 'Item Unavailable'}
                    </>
                  )}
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
import { Link } from 'react-router-dom';
import { 
  HiStar, 
  HiOutlineStar, 
  HiOutlineBriefcase, 
  HiOutlineLocationMarker 
} from 'react-icons/hi';

const GigCard = ({ service }) => {
  return (
    <div 
      className="group relative bg-white rounded-[32px] border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-[0_20px_40px_rgba(139,92,246,0.08)] hover:-translate-y-1 active:scale-[0.98] transform-gpu"
    >
      <Link to={`/gigs/${service._id}`} className="block">
        {/* Portfolio Preview Header */}
        <div className="relative h-44 bg-violet-50 overflow-hidden m-2 rounded-[24px]">
          {service.portfolio?.[0] ? (
            <img 
              src={service.portfolio[0]} 
              alt={service.skillTitle} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-violet-200">
              <HiOutlineBriefcase className="text-6xl" />
              <span className="text-[10px] font-black uppercase tracking-widest mt-2">Portfolio Pending</span>
            </div>
          )}
          
          <div className="absolute top-3 left-3">
            <span className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-black text-violet-600 shadow-sm border border-violet-100 uppercase tracking-widest">
              {service.category}
            </span>
          </div>
        </div>

        <div className="p-5 pt-3">
          {/* Header & Pricing */}
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-extrabold text-gray-950 text-lg tracking-tight leading-tight line-clamp-1 group-hover:text-violet-600 transition-colors">
              {service.skillTitle}
            </h3>
          </div>

          <p className="text-xs font-medium text-gray-500 line-clamp-2 mb-4 leading-relaxed">
            {service.description}
          </p>

          <div className="flex items-end justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Starting At</span>
              <span className="text-2xl font-black text-gray-950 tracking-tighter">₹{service.price}</span>
            </div>
            
            {/* Reputation Badge */}
            <div className="flex flex-col items-end">
              <div className="flex text-violet-500 text-xs">
                {service.averageRating > 0 ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    i < Math.round(service.averageRating) ? <HiStar key={i} /> : <HiOutlineStar key={i} className="text-gray-200" />
                  ))
                ) : (
                  <span className="text-[10px] font-bold text-gray-300 uppercase">No Reviews</span>
                )}
              </div>
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter mt-1">
                {service.totalReviews} campus reviews
              </span>
            </div>
          </div>

          {/* Provider Section */}
          <div className="mt-5 pt-4 border-t border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative">
                <img
                  src={service.provider?.profileImage || `https://ui-avatars.com/api/?name=${service.provider?.name}&background=8b5cf6&color=fff&size=64`}
                  className="w-6 h-6 rounded-lg object-cover ring-2 ring-white" 
                  alt="provider"
                />
                <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 border-2 border-white rounded-full"></div>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-gray-900 truncate uppercase tracking-tight">
                  {service.provider?.name?.split(' ')[0]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 text-violet-500 font-bold text-[10px] uppercase tracking-tighter">
              <HiOutlineLocationMarker />
              <span className="truncate max-w-[80px]">{service.provider?.department?.split(' ')[0] || 'Peer'}</span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default GigCard;
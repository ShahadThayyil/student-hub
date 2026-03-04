import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toggleWishlist } from '../../services/authService';
import { 
  HiHeart, 
  HiOutlineHeart, 
  HiOutlineEye, 
  HiOutlineLocationMarker 
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const conditionColors = {
  'New': 'bg-emerald-50 text-emerald-600',
  'Like New': 'bg-blue-50 text-blue-600',
  'Good': 'bg-amber-50 text-amber-600',
  'Fair': 'bg-orange-50 text-orange-600',
  'Poor': 'bg-red-50 text-red-600',
};

const ProductCard = ({ product, onWishlistChange }) => {
  const { user, updateUser } = useAuth();
  const isWishlisted = user?.wishlist?.includes(product._id);

  const handleWishlist = async (e) => {
    e.preventDefault(); 
    if (!user) return toast.error('Login to wishlist items');
    try {
      const { data } = await toggleWishlist(product._id);
      updateUser({ wishlist: data.wishlist });
      onWishlistChange?.();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div 
      className="group relative bg-white rounded-[32px] border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 active:scale-[0.98] transform-gpu"
    >
      <Link to={`/marketplace/${product._id}`} className="block">
        {/* Image Container */}
        <div className="relative h-56 bg-gray-50 overflow-hidden m-2 rounded-[24px]">
          <img
            src={product.images?.[0] || 'https://placehold.co/400x300/f8fafc/94a3b8?text=Product'}
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          
          <div className="absolute top-3 left-3 flex gap-2">
            <span className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold text-gray-900 shadow-sm border border-white/20 uppercase tracking-widest">
              {product.category}
            </span>
          </div>

          {user && (
            <button 
              onClick={handleWishlist}
              className="absolute top-3 right-3 z-10 w-9 h-9 bg-white/90 backdrop-blur-md rounded-xl flex items-center justify-center shadow-sm hover:bg-white transition-colors active:scale-90 border border-white/20"
            >
              {isWishlisted ? (
                <HiHeart className="text-red-500 text-xl" />
              ) : (
                <HiOutlineHeart className="text-gray-900 text-xl" />
              )}
            </button>
          )}

          <div className="absolute bottom-3 left-3">
             <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter shadow-sm border border-white/10 ${conditionColors[product.condition] || 'bg-white text-gray-600'}`}>
                {product.condition}
             </span>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-5 pt-3">
          <h3 className="font-extrabold text-gray-950 text-lg tracking-tight leading-tight line-clamp-1 group-hover:text-primary-600 transition-colors">
            {product.title}
          </h3>

          <p className="text-xs font-medium text-gray-500 line-clamp-2 mt-2 mb-4 leading-relaxed">
            {product.description}
          </p>

          <div className="flex items-end justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Current Price</span>
              <span className="text-2xl font-black text-gray-950 tracking-tighter">₹{product.price}</span>
            </div>
            
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-xl text-gray-400">
               <HiOutlineEye className="text-sm" />
               <span className="text-[10px] font-bold">{product.views || 0}</span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative">
                <img
                  src={product.seller?.profileImage || `https://ui-avatars.com/api/?name=${product.seller?.name}&size=64&background=3b82f6&color=fff`}
                  className="w-6 h-6 rounded-lg object-cover ring-2 ring-white" 
                  alt="seller"
                />
                <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 border-2 border-white rounded-full"></div>
              </div>
              <span className="text-[10px] font-bold text-gray-900 truncate uppercase tracking-tight">
                {product.seller?.name?.split(' ')[0]}
              </span>
            </div>

            <div className="flex items-center gap-1 text-primary-500 font-bold text-[10px] uppercase tracking-tighter">
              <HiOutlineLocationMarker />
              <span className="truncate max-w-[80px]">{product.seller?.college?.split(' ')[0]}</span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
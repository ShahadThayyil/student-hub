import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toggleWishlist } from '../../services/authService';
import { gsap } from '../../animations/gsap';

const conditionColors = {
  'New': 'bg-green-100 text-green-700',
  'Like New': 'bg-blue-100 text-blue-700',
  'Good': 'bg-yellow-100 text-yellow-700',
  'Fair': 'bg-orange-100 text-orange-700',
  'Poor': 'bg-red-100 text-red-700',
};

const ProductCard = ({ product, onWishlistChange }) => {
  const { user, updateUser } = useAuth();
  const cardRef = useRef();
  const isWishlisted = user?.wishlist?.includes(product._id);

//   useEffect(() => {
//     const card = cardRef.current;
//     const enter = () => gsap.to(card, { y: -4, scale: 1.01, duration: 0.2, ease: 'power2.out' });
//     const leave = () => gsap.to(card, { y: 0, scale: 1, duration: 0.2, ease: 'power2.out' });
//     card.addEventListener('mouseenter', enter);
//     card.addEventListener('mouseleave', leave);
//     return () => { card.removeEventListener('mouseenter', enter); card.removeEventListener('mouseleave', leave); };
//   }, []);

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) return;
    try {
      const { data } = await toggleWishlist(product._id);
      updateUser({ wishlist: data.wishlist });
      onWishlistChange?.();
    } catch (err) { console.error(err); }
  };

  return (
    <div ref={cardRef} className="card group cursor-pointer transition-shadow duration-300 hover:shadow-md gsap-anim">
      <Link to={`/marketplace/${product._id}`}>
        <div className="relative h-48 bg-gray-100 dark:bg-gray-700 overflow-hidden">
          <img
            src={product.images?.[0] || 'https://placehold.co/400x300/e2e8f0/94a3b8?text=No+Image'}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {user && (
            <button onClick={handleWishlist}
              className="absolute top-3 right-3 w-8 h-8 bg-white/90 dark:bg-gray-800/90 rounded-full flex items-center justify-center shadow-sm hover:scale-110 transition-transform">
              {isWishlisted ? '❤️' : '🤍'}
            </button>
          )}
          <span className="absolute top-3 left-3 badge bg-white/90 dark:bg-gray-800/90 text-gray-700 dark:text-gray-300">
            {product.category}
          </span>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 dark:text-white truncate mb-1">{product.title}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{product.description}</p>
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold text-primary-600 dark:text-primary-400">₹{product.price}</span>
            <span className={`badge text-xs ${conditionColors[product.condition] || 'bg-gray-100 text-gray-600'}`}>
              {product.condition}
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center gap-2">
            <img
              src={product.seller?.profileImage || `https://ui-avatars.com/api/?name=${product.seller?.name}&size=32&background=3b82f6&color=fff`}
              className="w-6 h-6 rounded-full object-cover" alt="seller"
            />
            <span className="text-xs text-gray-500 dark:text-gray-400 truncate">{product.seller?.name}</span>
            <span className="text-xs text-gray-400 ml-auto">👁 {product.views}</span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from '../../animations/gsap';

const GigCard = ({ service }) => {
  const cardRef = useRef();

//   useEffect(() => {
//     const card = cardRef.current;
//     const enter = () => gsap.to(card, { y: -4, duration: 0.2 });
//     const leave = () => gsap.to(card, { y: 0, duration: 0.2 });
//     card.addEventListener('mouseenter', enter);
//     card.addEventListener('mouseleave', leave);
//     return () => { card.removeEventListener('mouseenter', enter); card.removeEventListener('mouseleave', leave); };
//   }, []);

  return (
    <div ref={cardRef} className="card hover:shadow-md transition-shadow duration-300 gsap-anim">
      <Link to={`/gigs/${service._id}`}>
        <div className="p-5">
          <div className="flex items-start justify-between mb-3">
            <span className="badge bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300">
              {service.category}
            </span>
            <span className="text-xl font-bold text-primary-600 dark:text-primary-400">₹{service.price}</span>
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{service.skillTitle}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">{service.description}</p>
          {service.portfolio?.[0] && (
            <img src={service.portfolio[0]} alt="portfolio" className="w-full h-32 object-cover rounded-lg mb-4" />
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img
                src={service.provider?.profileImage || `https://ui-avatars.com/api/?name=${service.provider?.name}&background=8b5cf6&color=fff`}
                className="w-8 h-8 rounded-full object-cover" alt="provider"
              />
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{service.provider?.name}</p>
                <p className="text-xs text-gray-500">{service.provider?.department}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm">{service.averageRating > 0 ? '⭐'.repeat(Math.round(service.averageRating)) : '—'}</div>
              <div className="text-xs text-gray-500">{service.totalReviews} reviews</div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default GigCard;
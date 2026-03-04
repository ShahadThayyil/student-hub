import { useRef, useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
// Using stable React Icons (Hi - Heroicons)
import { 
  HiOutlineShoppingBag, 
  HiOutlineCube, 
  HiOutlineBriefcase, 
  HiOutlineChatAlt2,
  HiOutlineUserCircle,
  HiOutlineLogout,
  HiOutlineViewGrid,
  HiChevronDown,
  HiMenuAlt3,
  HiX
} from 'react-icons/hi';

const Navbar = () => {
  const { user, logoutUser, isAuthenticated } = useAuth();
  const { notifications } = useChat();
  const navRef = useRef();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const navLinks = [
    { to: '/marketplace', label: 'Marketplace', icon: <HiOutlineShoppingBag /> },
    { to: '/rentals', label: 'Rentals', icon: <HiOutlineCube /> },
    { to: '/gigs', label: 'Gigs', icon: <HiOutlineBriefcase /> },
  ];

  const handleLogout = () => {
    logoutUser();
    navigate('/');
    setDropdownOpen(false);
  };

  return (
    <nav 
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out
        ${scrolled 
          ? 'py-2 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)]' 
          : 'py-4 bg-white border-b border-transparent'}
      `}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="relative">
              <div className="w-9 h-9   flex items-center justify-center  transition-transform duration-300">
                {/* <span className="text-white font-bold text-xs tracking-tighter italic">CH</span> */}
                <img src="https://images.scalebranding.com/sh-logo-cf81c50b-26be-4781-a981-147eed072e5b.jpg" alt="logo" />
              </div>
              <div className="absolute -inset-1  rounded-xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
            </div>
            <span className="font-extrabold text-xl tracking-tight text-gray-900">
              STUDENT HUB
            </span>
          </Link>

          {/* Desktop Navigation "Island" */}
          <div className="hidden md:flex items-center bg-gray-100/50 p-1 rounded-2xl border border-gray-200/50">
            {navLinks.map(link => (
              <Link 
                key={link.to} 
                to={link.to}
                className={`flex items-center gap-2 px-5 py-2 text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300
                  ${location.pathname === link.to
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-900'}`}
              >
                <span className="text-base">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Actions Section */}
          <div className="flex items-center gap-2">
            
            {isAuthenticated ? (
              <>
                <Link 
                  to="/chat" 
                  className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 border border-gray-200 hover:border-primary-500 hover:text-primary-600 transition-all text-gray-600"
                >
                  <HiOutlineChatAlt2 className="text-xl" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary-600 text-white text-[10px] font-bold rounded-lg flex items-center justify-center ring-4 ring-white">
                      {notifications.length}
                    </span>
                  )}
                </Link>

                <div className="relative ml-1">
                  <button 
                    onClick={() => setDropdownOpen(p => !p)}
                    className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-2xl bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-all"
                  >
                    <img
                      src={user?.profileImage || `https://ui-avatars.com/api/?name=${user?.name}&background=3b82f6&color=fff`}
                      className="w-8 h-8 rounded-xl object-cover ring-2 ring-white" 
                      alt="avatar" 
                    />
                    <span className="hidden lg:block text-xs font-bold text-gray-700 tracking-wide uppercase">
                      {user?.name?.split(' ')[0]}
                    </span>
                    <HiChevronDown className={`text-gray-400 transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-3 w-64 bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">
                      <div className="px-6 py-5 bg-gray-50/50 border-b border-gray-100">
                        <p className="text-sm font-bold text-gray-900 truncate">{user?.name}</p>
                        <p className="text-[10px] font-bold text-primary-500 uppercase tracking-tighter mt-0.5">{user?.college}</p>
                      </div>
                      <div className="p-2">
                        {[
                          { to: '/dashboard', label: 'Dashboard', icon: <HiOutlineViewGrid /> },
                          { to: '/profile', label: 'Profile', icon: <HiOutlineUserCircle /> },
                          ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin Panel', icon: <HiOutlineLogout /> }] : []),
                        ].map(item => (
                          <Link 
                            key={item.to} 
                            to={item.to} 
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center gap-3 px-4 py-3 text-xs font-bold text-gray-600 rounded-2xl hover:bg-primary-50 hover:text-primary-600 transition-colors"
                          >
                            <span className="text-lg">{item.icon}</span>
                            {item.label}
                          </Link>
                        ))}
                      </div>
                      <div className="p-2 border-t border-gray-100">
                        <button 
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-500 rounded-2xl hover:bg-red-50 transition-colors"
                        >
                          <HiOutlineLogout className="text-lg" />
                          Logout Session
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-xs font-bold text-gray-600 px-4 hover:text-primary-600 transition-colors">Login</Link>
                <Link to="/register" className="bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold py-2.5 px-6 rounded-xl shadow-lg shadow-primary-500/25 transition-all active:scale-95">Sign Up</Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button 
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 border border-gray-200 text-gray-600"
              onClick={() => setMenuOpen(p => !p)}
            >
              {menuOpen ? <HiX className="text-xl" /> : <HiMenuAlt3 className="text-xl" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div className="md:hidden py-6 space-y-2 border-t border-gray-100 mt-2 animate-in slide-in-from-top duration-300">
            {navLinks.map(link => (
              <Link 
                key={link.to} 
                to={link.to} 
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-4 rounded-2xl text-sm font-bold tracking-widest uppercase transition-all
                  ${location.pathname === link.to 
                    ? 'bg-primary-50 text-primary-600' 
                    : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <span className="text-xl">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
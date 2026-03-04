import { Link } from 'react-router-dom';
import { 
  HiOutlineGlobeAlt, 
  HiOutlineShieldCheck, 
  HiOutlineFingerPrint 
} from 'react-icons/hi';

const Footer = () => {
  const sections = [
    { 
      title: 'Navigation', 
      links: [
        { to: '/marketplace', label: 'Marketplace' }, 
        { to: '/rentals', label: 'Rentals' }, 
        { to: '/gigs', label: 'Student Gigs' }
      ] 
    },
    { 
      title: 'Console', 
      links: [
        { to: '/login', label: 'Access' }, 
        { to: '/register', label: 'Join Hub' }, 
        { to: '/dashboard', label: 'User Console' }
      ] 
    },
    { 
      title: 'Protocol', 
      links: [
        { to: '#', label: 'System Status' }, 
        { to: '#', label: 'Security' }, 
        { to: '#', label: 'Support' }
      ] 
    },
  ];

  return (
    <footer className="bg-white border-t border-gray-100 pt-24 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* --- MAIN GRID --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 mb-20">
          
          {/* Brand Identity Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-950 rounded-xl flex items-center justify-center text-white shadow-xl shadow-gray-950/10">
                <HiOutlineFingerPrint className="text-xl" />
              </div>
              <span className="text-2xl font-black text-gray-950 tracking-tighter uppercase italic">
                Student Hub<span className="text-primary-600">.</span>
              </span>
            </div>
            <p className="text-sm font-medium text-gray-500 leading-relaxed max-w-sm">
              An architectural approach to campus commerce. 
              Verified peer-to-peer exchange for the modern student ecosystem.
            </p>
            <div className="flex gap-4 pt-2">
              <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
                <HiOutlineShieldCheck className="text-sm" />
                <span className="text-[10px] font-black uppercase tracking-widest">Verified Hub</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-600 rounded-full border border-primary-100">
                <HiOutlineGlobeAlt className="text-sm" />
                <span className="text-[10px] font-black uppercase tracking-widest">v.beta</span>
              </div>
            </div>
          </div>

          {/* Links Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-12">
            {sections.map(section => (
              <div key={section.title}>
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-6 px-1">
                  {section.title}
                </h4>
                <ul className="space-y-4">
                  {section.links.map(link => (
                    <li key={link.label}>
                      <Link 
                        to={link.to} 
                        className="text-sm font-bold text-gray-600 hover:text-primary-600 transition-all hover:translate-x-1 inline-block"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* --- BOTTOM BAR --- */}
        <div className="pt-10 border-t border-gray-50 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col md:flex-row items-center gap-2 md:gap-6">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              © 2026 Student Hub
            </p>
            <span className="hidden md:block w-1 h-1 bg-gray-200 rounded-full" />
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest italic">
              Developed By Muhammed Shahad T
            </p>
          </div>

          <div className="flex gap-8">
            <Link to="#" className="text-[10px] font-black text-gray-400 hover:text-gray-950 transition-colors uppercase tracking-widest">
              Privacy / Intel
            </Link>
            <Link to="#" className="text-[10px] font-black text-gray-400 hover:text-gray-950 transition-colors uppercase tracking-widest">
              Terms / Protocol
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
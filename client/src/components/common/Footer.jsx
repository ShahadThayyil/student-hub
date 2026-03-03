import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-gray-900 text-gray-300 py-12 mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">CH</span>
            </div>
            <span className="font-bold text-white text-lg">CampusHive</span>
          </div>
          <p className="text-sm leading-relaxed text-gray-400">
            The trusted campus marketplace for verified students.
          </p>
        </div>
        {[
          { title: 'Platform', links: [{ to: '/marketplace', label: 'Marketplace' }, { to: '/rentals', label: 'Rentals' }, { to: '/gigs', label: 'Gigs' }] },
          { title: 'Account', links: [{ to: '/login', label: 'Login' }, { to: '/register', label: 'Sign Up' }, { to: '/dashboard', label: 'Dashboard' }] },
          { title: 'Support', links: [{ to: '#', label: 'Help Center' }, { to: '#', label: 'Contact Us' }, { to: '#', label: 'Report Issue' }] },
        ].map(section => (
          <div key={section.title}>
            <h4 className="font-semibold text-white mb-3">{section.title}</h4>
            <ul className="space-y-2">
              {section.links.map(link => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-gray-400 hover:text-white transition-colors">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-gray-700 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-gray-500">© 2024 CampusHive. All rights reserved.</p>
        <div className="flex gap-4 text-sm text-gray-500">
          <Link to="#" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link to="#" className="hover:text-white transition-colors">Terms of Service</Link>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
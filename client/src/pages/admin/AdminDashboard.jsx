import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => { setStats(data); setLoading(false); })
      .catch(() => { toast.error('Failed to load stats'); setLoading(false); });
  }, []);

  if (loading) return <Loader fullScreen />;

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers, icon: '👥', color: 'from-blue-500 to-cyan-500' },
    { label: 'Total Products', value: stats?.totalProducts, icon: '📦', color: 'from-purple-500 to-pink-500' },
    { label: 'Total Services', value: stats?.totalServices, icon: '⚡', color: 'from-amber-500 to-orange-500' },
    { label: 'Reported', value: stats?.reportedProducts, icon: '🚨', color: 'from-red-500 to-rose-500' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-rose-500 rounded-xl flex items-center justify-center text-white">🛡️</div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {statCards.map(s => (
            <div key={s.label} className={`bg-gradient-to-br ${s.color} rounded-2xl p-6 text-white`}>
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-3xl font-bold">{s.value ?? 0}</div>
              <div className="text-sm opacity-80 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { to: '/admin/users', title: 'Manage Users', desc: 'View, block/unblock users', icon: '👥' },
            { to: '/admin/listings', title: 'Reported Listings', desc: 'Review and clear reports', icon: '🚨' },
          ].map(item => (
            <Link key={item.to} to={item.to} className="card p-6 hover:shadow-md transition-shadow group">
              <div className="text-3xl mb-3">{item.icon}</div>
              <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-1 group-hover:text-primary-600 transition-colors">{item.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{item.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
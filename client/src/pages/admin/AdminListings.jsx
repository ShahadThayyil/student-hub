import { useState, useEffect } from 'react';
import api from '../../services/api';
import { deleteProduct } from '../../services/productService';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const AdminListings = () => {
  const [reported, setReported] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReported = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reported');
      setReported(data);
    } catch { toast.error('Failed to load reports'); }
    setLoading(false);
  };

  useEffect(() => { fetchReported(); }, []);

  const handleClearReport = async (id) => {
    try {
      await api.put(`/admin/reported/${id}/clear`);
      setReported(p => p.filter(r => r._id !== id));
      toast.success('Report cleared');
    } catch { toast.error('Failed to clear report'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this listing permanently?')) return;
    try {
      await deleteProduct(id);
      setReported(p => p.filter(r => r._id !== id));
      toast.success('Listing deleted');
    } catch { toast.error('Failed to delete'); }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-2xl">🚨</span>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reported Listings</h1>
          <span className="badge bg-red-100 text-red-700 ml-2">{reported.length} reports</span>
        </div>

        {reported.length === 0 ? (
          <div className="text-center py-20 card p-8">
            <div className="text-6xl mb-4">✅</div>
            <p className="text-xl font-semibold text-gray-600 dark:text-gray-400">No reported listings</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reported.map(item => (
              <div key={item._id} className="card p-5 flex flex-col sm:flex-row gap-4">
                <img src={item.images?.[0] || 'https://placehold.co/120x90/e2e8f0/94a3b8?text=?'}
                  className="w-full sm:w-32 h-24 rounded-xl object-cover flex-shrink-0" alt={item.title} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-lg">{item.title}</h3>
                      <p className="text-sm text-gray-500 mt-0.5">
                        Seller: <span className="font-medium text-gray-700 dark:text-gray-300">{item.seller?.name}</span>
                        <span className="ml-2 text-gray-400">({item.seller?.email})</span>
                      </p>
                    </div>
                    <span className="text-xl font-bold text-primary-600">₹{item.price}</span>
                  </div>
                  {item.reportReason && (
                    <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                      <p className="text-sm text-red-700 dark:text-red-300"><span className="font-semibold">Reason: </span>{item.reportReason}</p>
                    </div>
                  )}
                  <div className="flex gap-2 mt-4">
                    <button onClick={() => handleClearReport(item._id)} className="btn-secondary text-sm py-2 px-4">✅ Clear Report</button>
                    <button onClick={() => handleDelete(item._id)} className="btn-danger text-sm py-2 px-4">🗑️ Delete Listing</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminListings;
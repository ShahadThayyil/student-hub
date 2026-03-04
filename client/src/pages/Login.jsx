import { useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { login } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineFingerPrint, HiOutlineArrowRight } from 'react-icons/hi';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await login(form);
      loginUser(data.user, data.token);
      toast.success(`Access Granted. Welcome, ${data.user.name.split(' ')[0]}.`);
      navigate(location.state?.from?.pathname || '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6 py-24 relative overflow-hidden">
      {/* Background Architectural Detail */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-full pointer-events-none opacity-[0.03]">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', size: '40px 40px', backgroundSize: '40px 40px' }} />
      </div>

      <div className="w-full max-w-[440px] z-10">
        {/* Brand Protocol */}
        <div className="text-center mb-12">
         
          <h1 className="text-4xl font-black text-gray-950 tracking-tighter leading-none uppercase">
            Initialize Access
          </h1>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mt-3">
            Secure Student Authentication Protocol
          </p>
        </div>

        {/* Login Island */}
        <div className="bg-gray-50/50 backdrop-blur-xl border border-gray-100 p-1 rounded-[48px] shadow-2xl shadow-gray-950/5">
          <form onSubmit={handleSubmit} className="bg-white p-8 md:p-10 rounded-[46px] border border-gray-100 space-y-6">
            <div className="space-y-4">
              {/* Email Field */}
              <div className="relative group">
                <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-1">
                  <HiOutlineMail className="text-sm" /> Digital ID (Email)
                </label>
                <input 
                  type="email" 
                  className="w-full pl-5 pr-5 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-primary-500/30 focus:ring-4 focus:ring-primary-500/5 outline-none transition-all font-medium text-sm" 
                  placeholder="you@college.edu"
                  value={form.email} 
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))} 
                  required 
                />
              </div>

              {/* Password Field */}
              <div className="relative group">
                <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-1">
                  <HiOutlineLockClosed className="text-sm" /> Access Key
                </label>
                <input 
                  type="password" 
                  className="w-full pl-5 pr-5 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-primary-500/30 focus:ring-4 focus:ring-primary-500/5 outline-none transition-all font-medium text-sm" 
                  placeholder="••••••••"
                  value={form.password} 
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))} 
                  required 
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="w-full py-5 bg-gray-950 text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-gray-900/20 hover:bg-primary-600 transition-all active:scale-95 flex items-center justify-center gap-3 group disabled:opacity-50"
            >
              {loading ? (
                'Processing...'
              ) : (
                <>Sign In <HiOutlineArrowRight className="text-lg group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>

            <div className="pt-4 text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
                New to the hub?{' '}
                <Link to="/register" className="text-primary-600 hover:text-primary-700 underline underline-offset-4">
                  Create Identity
                </Link>
              </p>
            </div>
          </form>
        </div>

        {/* Security Footer */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-widest">End-to-End Encrypted Login</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
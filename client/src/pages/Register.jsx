import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/authService';
import toast from 'react-hot-toast';
import { 
  HiOutlineUser, 
  HiOutlineMail, 
  HiOutlineAcademicCap, 
  HiOutlineLibrary, 
  HiOutlineCalendar, 
  HiOutlineLockClosed, 
  HiOutlineFingerPrint,
  HiOutlineArrowRight
} from 'react-icons/hi';

const COLLEGES = ['Delhi University', 'IIT Delhi', 'IIT Bombay', 'BITS Pilani', 'NIT Trichy', 'Anna University', 'Mumbai University', 'Pune University', 'VIT Vellore', 'Other'];
const DEPARTMENTS = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Business', 'Arts', 'Commerce', 'Law', 'Medicine', 'Other'];

const Register = () => {
  const formRef = useRef();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    college: '',
    department: '',
    year: ''
  });

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword)
      return toast.error('Passwords do not match');

    if (form.password.length < 6)
      return toast.error('Password must be at least 6 characters');

    setLoading(true);

    try {
      await register(form);
      toast.success('Registration successful!');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6 py-20 relative overflow-hidden">
      {/* Background Architectural Grid */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none opacity-[0.03]">
        <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(#000 1.5px, transparent 1.5px), linear-gradient(90deg, #000 1.5px, transparent 1.5px)', backgroundSize: '60px 60px' }} />
      </div>

      <div className="w-full max-w-[640px] z-10">
     

        {/* Register Island */}
        <div className="bg-gray-50/50 backdrop-blur-xl border border-gray-100 p-1 rounded-[48px] shadow-2xl shadow-gray-950/5">
          <form onSubmit={handleSubmit} className="bg-white p-8 md:p-12 rounded-[46px] border border-gray-100 space-y-8">
            
            {/* --- Section 1: Basic Intelligence --- */}
            <div className="space-y-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-[9px] font-black uppercase tracking-widest">Step 01 / Profile Info</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">
                    <HiOutlineUser className="text-sm" /> Full Name
                  </label>
                  <input name="name" required className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-primary-500/30 focus:ring-4 focus:ring-primary-500/5 outline-none transition-all font-medium text-sm" placeholder="John Doe" value={form.name} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">
                    <HiOutlineMail className="text-sm" /> College Email
                  </label>
                  <input name="email" type="email" required className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-primary-500/30 focus:ring-4 focus:ring-primary-500/5 outline-none transition-all font-medium text-sm" placeholder="you@college.edu" value={form.email} onChange={handleChange} />
                </div>
              </div>
            </div>

            {/* --- Section 2: Academic Credentials --- */}
            <div className="space-y-5 pt-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest">Step 02 / Academic Link</span>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">
                    <HiOutlineLibrary className="text-sm" /> College
                  </label>
                  <select name="college" required className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/5 outline-none transition-all font-bold text-sm appearance-none cursor-pointer" value={form.college} onChange={handleChange}>
                    <option value="">Select College</option>
                    {COLLEGES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">
                      <HiOutlineAcademicCap className="text-sm" /> Department
                    </label>
                    <select name="department" required className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/5 outline-none transition-all font-bold text-sm appearance-none cursor-pointer" value={form.department} onChange={handleChange}>
                      <option value="">Select Dept</option>
                      {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">
                      <HiOutlineCalendar className="text-sm" /> Year of Study
                    </label>
                    <select name="year" required className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/5 outline-none transition-all font-bold text-sm appearance-none cursor-pointer" value={form.year} onChange={handleChange}>
                      <option value="">Year</option>
                      {[1,2,3,4,5].map((y) => (
                        <option key={y} value={y}>{y}{y===1?'st':y===2?'nd':y===3?'rd':'th'} Year</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* --- Section 3: Security Protocol --- */}
            <div className="space-y-5 pt-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-[9px] font-black uppercase tracking-widest">Step 03 / Security Key</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">
                    <HiOutlineLockClosed className="text-sm" /> Password
                  </label>
                  <input name="password" type="password" required className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-primary-500/30 focus:ring-4 focus:ring-primary-500/5 outline-none transition-all font-medium text-sm" placeholder="••••••••" value={form.password} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">
                    <HiOutlineLockClosed className="text-sm" /> Confirm Key
                  </label>
                  <input name="confirmPassword" type="password" required className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-primary-500/30 focus:ring-4 focus:ring-primary-500/5 outline-none transition-all font-medium text-sm" placeholder="••••••••" value={form.confirmPassword} onChange={handleChange} />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-5 bg-gray-950 text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-gray-900/20 hover:bg-primary-600 transition-all active:scale-95 flex items-center justify-center gap-3 group disabled:opacity-50">
              {loading ? 'Creating Identity...' : <>{'Create Account'} <HiOutlineArrowRight className="text-lg group-hover:translate-x-1 transition-transform" /></>}
            </button>

            <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              By registering, you agree to the <span className="text-gray-900 underline underline-offset-4 cursor-pointer">Protocol Terms</span>
            </p>

            <div className="pt-4 text-center border-t border-gray-50">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Already have an identity?{' '}
                <Link to="/login" className="text-primary-600 hover:text-primary-700 underline underline-offset-4 font-black">Access Hub</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/authService';
import toast from 'react-hot-toast';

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

      // ✅ Updated message (no email verification)
      toast.success('Registration successful!');

      navigate('/login');

    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4 py-12 pt-24">
      <div ref={formRef} className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold">CH</span>
            </div>
            <span className="font-bold text-xl text-gray-900 dark:text-white">
              CampusHive
            </span>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Create account
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Join your campus marketplace today
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card p-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="label">Full Name</label>
              <input
                name="name"
                className="input"
                placeholder="John Doe"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className="label">College Email</label>
              <input
                name="email"
                type="email"
                className="input"
                placeholder="you@college.edu"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div>
            <label className="label">College</label>
            <select
              name="college"
              className="input"
              value={form.college}
              onChange={handleChange}
              required
            >
              <option value="">Select College</option>
              {COLLEGES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Department</label>
              <select
                name="department"
                className="input"
                value={form.department}
                onChange={handleChange}
                required
              >
                <option value="">Select Department</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Year of Study</label>
              <select
                name="year"
                className="input"
                value={form.year}
                onChange={handleChange}
                required
              >
                <option value="">Year</option>
                {[1,2,3,4,5].map((y) => (
                  <option key={y} value={y}>
                    {y}{y===1?'st':y===2?'nd':y===3?'rd':'th'} Year
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Password</label>
              <input
                name="password"
                type="password"
                className="input"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="label">Confirm Password</label>
              <input
                name="confirmPassword"
                type="password"
                className="input"
                placeholder="••••••••"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 text-base"
          >
            {loading ? 'Creating Account...' : 'Create Account 🚀'}
          </button>

          <p className="text-center text-sm text-gray-600 dark:text-gray-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-primary-600 dark:text-primary-400 font-medium hover:underline"
            >
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
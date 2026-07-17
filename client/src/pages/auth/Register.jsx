import React, { useState, useEffect } from 'react';
<<<<<<< HEAD
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { registerUser, clearError } from '../../redux/authSlice';

const ROLES = [
  {
    value: 'customer',
    label: '🏠 Customer',
    desc: 'I want to design my space'
  }, 
  {
    value: 'designer',
    label: '✏️ Designer',
    desc: 'I offer design services'
  }
];

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation(); // Hook to access previous history state
  
  const { loading, error, user } = useSelector(s => s.auth);
  
=======
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { registerUser, clearError } from '../../redux/authSlice';
const ROLES = [{
  value: 'customer',
  label: '🏠 Customer',
  desc: 'I want to design my space'
}, {
  value: 'designer',
  label: '✏️ Designer',
  desc: 'I offer design services'
}];
export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    loading,
    error,
    user
  } = useSelector(s => s.auth);
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'customer'
  });
<<<<<<< HEAD
  
  const [showPass, setShowPass] = useState(false);
  const [formError, setFormError] = useState('');

  // Get the redirect path if user came from a specific page (e.g., Cart/Product page)
  const fromPath = location.state?.from;

  useEffect(() => {
    if (user) {
      // SEQUENCE FIX: If 'fromPath' exists, send user back to their active session/cart
      if (fromPath) {
        navigate(fromPath, { replace: true });
        return;
      }

=======
  const [showPass, setShowPass] = useState(false);
  const [formError, setFormError] = useState('');
  useEffect(() => {
    if (user) {
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
      const redirects = {
        admin: '/admin/dashboard',
        customer: '/customer/dashboard',
        designer: '/designer/dashboard'
      };
<<<<<<< HEAD
      navigate(redirects[user.role] || '/', { replace: true });
    }
  }, [user, navigate, fromPath]);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleSubmit = e => {
    e.preventDefault();
    setFormError('');
    
    // ENGLISHED: Errors converted to standard English strings
    if (!form.name || !form.email || !form.password) {
      return setFormError('Please fill in all the required fields');
    }
    if (form.password.length < 6) {
      return setFormError('Password must be at least 6 characters long');
    }
    if (form.password !== form.confirmPassword) {
      return setFormError('Passwords do not match');
    }
    
=======
      navigate(redirects[user.role] || '/', {
        replace: true
      });
    }
  }, [user, navigate]);
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);
  const handleSubmit = e => {
    e.preventDefault();
    setFormError('');
    if (!form.name || !form.email || !form.password) return setFormError('Saari zaroori fields bharo');
    if (form.password.length < 6) return setFormError('Password kam se kam 6 characters ka hona chahiye');
    if (form.password !== form.confirmPassword) return setFormError('Passwords match nahi kar rahe');
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
    dispatch(registerUser({
      name: form.name,
      email: form.email,
      phone: form.phone,
      password: form.password,
      role: form.role
    }));
  };
<<<<<<< HEAD

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const inputClass = "w-full box-border py-3 px-4 bg-white/10 border border-[var(--color-border-glass-subtle)] text-white placeholder-white/50 rounded-xl text-[14px] outline-none backdrop-blur-md focus:border-[var(--color-border-glass-light)] focus:bg-white/20 transition-all duration-200 [-webkit-text-fill-color:white] [transition:background-color_5000s_ease-in-out_0s]";

  return (
    <div className="min-h-screen flex items-center justify-center p-5 mt-16">
      <div className="bg-[var(--color-glass-staging)] border border-[var(--color-border-glass-light)] backdrop-blur-xl rounded-[24px] py-9 px-10 w-full max-w-[520px] shadow-[var(--shadow-glass-depth)]">
        
=======
  const set = (k, v) => setForm(p => ({
    ...p,
    [k]: v
  }));
  const inputClass = "w-full box-border py-3 px-4 bg-white/10 border border-[var(--color-border-glass-subtle)] text-white placeholder-white/50 rounded-xl text-[14px] outline-none backdrop-blur-md focus:border-[var(--color-border-glass-light)] focus:bg-white/20 transition-all duration-200 [-webkit-text-fill-color:white] [transition:background-color_5000s_ease-in-out_0s]";
  return <div className="min-h-screen flex items-center justify-center p-5 mt-16">
      {}
      <div className="bg-[var(--color-glass-staging)] border border-[var(--color-border-glass-light)] backdrop-blur-xl rounded-[24px] py-9 px-10 w-full max-w-[520px] shadow-[var(--shadow-glass-depth)]">
        
        {}
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
        <div className="text-center mb-6">
          <div className="w-[54px] h-[54px] rounded-xl bg-white/10 border border-[var(--color-border-glass-light)] text-white text-[26px] font-bold flex items-center justify-center mx-auto mb-2.5 shadow-sm">
            G
          </div>
          <h1 className="text-[26px] font-bold text-white tracking-wide m-0">Somyalaya</h1>
          <p className="text-[12px] text-white/60 uppercase tracking-widest mt-1">Interior Design Platform</p>
        </div>

        <h2 className="text-[20px] font-bold text-white mb-1 text-center tracking-wide">Create Account</h2>
        <p className="text-[13px] text-white/50 text-center mb-6">Join thousands of happy customers</p>

<<<<<<< HEAD
        <div className="grid grid-cols-2 gap-3 mb-5">
          {ROLES.map(r => {
            const isActive = form.role === r.value;
            return (
              <button 
                key={r.value} 
                type="button" 
                role="button" 
                className={`flex flex-col gap-1 p-3.5 border rounded-xl cursor-pointer text-left backdrop-blur-md transition-all duration-300 ${isActive ? 'border-white bg-white text-[#152530] shadow-[var(--shadow-glass-depth)] font-bold' : 'border-[var(--color-border-glass-subtle)] bg-white/5 text-white opacity-70 hover:opacity-100'}`} 
                onClick={() => set('role', r.value)}
              >
                <span className={`text-[14px] font-bold ${isActive ? 'text-[#152530]' : 'text-white'}`}>{r.label}</span>
                <span className={`text-[11px] font-medium ${isActive ? 'text-[#152530]/80' : 'text-white/60'}`}>{r.desc}</span>
              </button>
            );
          })}
        </div>

        {(error || formError) && (
          <div className="bg-red-500/20 border border-red-500/40 text-red-200 py-2.5 px-3.5 rounded-xl text-[13px] mb-4 backdrop-blur-sm">
            ⚠️ {formError || error}
          </div>
        )}

=======
        {}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {ROLES.map(r => {
          const isActive = form.role === r.value;
          return <button key={r.value} type="button" role="button" className={`flex flex-col gap-1 p-3.5 border rounded-xl cursor-pointer text-left backdrop-blur-md transition-all duration-300 ${isActive ? 'border-white bg-white text-[#152530] shadow-[var(--shadow-glass-depth)] font-bold' : 'border-[var(--color-border-glass-subtle)] bg-white/5 text-white opacity-70 hover:opacity-100'}`} onClick={() => set('role', r.value)}>
                <span className={`text-[14px] font-bold ${isActive ? 'text-[#152530]' : 'text-white'}`}>{r.label}</span>
                <span className={`text-[11px] font-medium ${isActive ? 'text-[#152530]/80' : 'text-white/60'}`}>{r.desc}</span>
              </button>;
        })}
        </div>

        {}
        {(error || formError) && <div className="bg-red-500/20 border border-red-500/40 text-red-200 py-2.5 px-3.5 rounded-xl text-[13px] mb-4 backdrop-blur-sm">
            ⚠️ {formError || error}
          </div>}

        {}
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-white/70 uppercase tracking-[1px]">Full Name *</label>
<<<<<<< HEAD
              <input className={inputClass} type="text" placeholder="John Doe" value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-white/70 uppercase tracking-[1px]">Phone</label>
              <input className={inputClass} type="tel" placeholder="+1 234 567 890" value={form.phone} onChange={e => set('phone', e.target.value)} />
=======
              <input className={inputClass} type="text" placeholder="Rahul Dubey" value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-white/70 uppercase tracking-[1px]">Phone</label>
              <input className={inputClass} type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={e => set('phone', e.target.value)} />
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-white/70 uppercase tracking-[1px]">Email Address *</label>
            <input className={inputClass} type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-white/70 uppercase tracking-[1px]">Password *</label>
              <div className="relative">
                <input className={`${inputClass} pr-11`} type={showPass ? 'text' : 'password'} placeholder="Min. 6 characters" value={form.password} onChange={e => set('password', e.target.value)} required />
                <button type="button" role="button" className="absolute right-3.5 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer flex p-0 hover:bg-transparent shadow-none" onClick={() => setShowPass(p => !p)}>
                  {showPass ? <EyeOff size={15} className="text-white/60 hover:text-white" /> : <Eye size={15} className="text-white/60 hover:text-white" />}
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-white/70 uppercase tracking-[1px]">Confirm Password *</label>
              <input className={`${inputClass} ${form.confirmPassword && form.password !== form.confirmPassword ? 'border-red-500/50 focus:border-red-500' : ''}`} type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} required />
            </div>
          </div>

<<<<<<< HEAD
=======
          {}
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
          <button type="submit" role="button" className="w-full py-3.5 mt-2 text-[15px] font-bold rounded-xl border border-[var(--color-border-glass-light)] bg-white text-[#152530] hover:bg-white/90 hover:text-[#152530] transition-all duration-200 shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50" disabled={loading}>
            {loading ? <span>Creating account...</span> : <><UserPlus size={16} /> Create Account</>}
          </button>
        </form>

        <p className="text-center text-[14px] text-white/60 mt-5">
          Already have an account?{' '}
<<<<<<< HEAD
          {/* Ensure the state parameter passes down along through intermediate page-swaps if necessary */}
          <Link to="/login" state={{ from: fromPath }} className="text-white font-bold no-underline hover:underline transition-all ml-1 border-b border-white/30 pb-0.5">
=======
          <Link to="/login" className="text-white font-bold no-underline hover:underline transition-all ml-1 border-b border-white/30 pb-0.5">
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
            Sign in
          </Link>
        </p>
      </div>
<<<<<<< HEAD
    </div>
  );
}
=======
    </div>;
}
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6

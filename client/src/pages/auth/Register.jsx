import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, UserPlus, UserCheck } from 'lucide-react';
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
  
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'customer'
  });
  
  const [showPass, setShowPass] = useState(false);
  const [formError, setFormError] = useState('');

  // Get the redirect path if user came from a specific page (e.g., Cart/Product page)
  const fromPath = location.state?.from;

  useEffect(() => {
    if (user) {
      if (fromPath) {
        navigate(fromPath, { replace: true });
        return;
      }

      const redirects = {
        admin: '/admin/dashboard',
        customer: '/customer/dashboard',
        designer: '/designer/dashboard',
        guest: '/customer/dashboard' // Default redirect for guest
      };
      navigate(redirects[user.role] || '/', { replace: true });
    }
  }, [user, navigate, fromPath]);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleSubmit = e => {
    e.preventDefault();
    setFormError('');
    
    if (!form.name || !form.email || !form.password) {
      return setFormError('Please fill in all the required fields');
    }
    if (form.password.length < 6) {
      return setFormError('Password must be at least 6 characters long');
    }
    if (form.password !== form.confirmPassword) {
      return setFormError('Passwords do not match');
    }
    
    dispatch(registerUser({
      name: form.name,
      email: form.email,
      phone: form.phone,
      password: form.password,
      role: form.role
    }));
  };

  // Quick Guest Login Function
  const handleGuestLogin = () => {
    // Agar direct dashboard bhejna ho bina dispatch kiye:
    // navigate('/customer/dashboard');

    // Agar guest user create karke Redux me dispatch karna ho:
    const guestData = {
      name: 'Guest User',
      email: `guest_${Date.now()}@somyalaya.com`,
      phone: '',
      password: 'GuestPassword123',
      role: 'customer'
    };
    dispatch(registerUser(guestData));
  };

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  // Fixed text-color & removed background hover/fill artifacts
  const inputClass = "w-full box-border py-3 px-4 bg-card border border-white/20 rounded-xl text-[14px] text-white placeholder-white/50 outline-none backdrop-blur-md transition-none";

  return (
    <div className="min-h-screen flex items-center justify-center p-5 text-white">
      <div className="bg-card border border-white/20 backdrop-blur-xl rounded-[24px] py-9 px-10 w-full max-w-[520px] shadow-2xl">
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-[54px] h-[54px] rounded-xl bg-card border border-white/20 text-[26px] font-bold flex items-center justify-center mx-auto mb-2.5 text-white">
            G
          </div>
          <h1 className="text-[26px] font-bold tracking-wide m-0 text-white">Somyalaya</h1>
          <p className="text-[12px] uppercase tracking-widest mt-1 text-white/70">Interior Design Platform</p>
        </div>

        <h2 className="text-[20px] font-bold mb-1 text-center tracking-wide text-white">Create Account</h2>
        <p className="text-[13px] text-center mb-6 text-white/70">Join thousands of happy customers</p>

        {/* Role Selection (No hover color change) */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {ROLES.map(r => {
            const isActive = form.role === r.value;
            return (
              <button 
                key={r.value} 
                type="button" 
                role="button" 
                className={`flex flex-col gap-1 p-3.5 border rounded-xl cursor-pointer text-left backdrop-blur-md transition-none !transform-none !bg-card ${
                  isActive 
                    ? 'border-white text-white font-bold opacity-100' 
                    : 'border-white/20 text-white/60 opacity-60'
                }`} 
                onClick={() => set('role', r.value)}
              >
                <span className="text-[14px] font-bold text-white">{r.label}</span>
                <span className="text-[11px] font-medium text-white/80">{r.desc}</span>
              </button>
            );
          })}
        </div>

        {/* Error Alert */}
        {(error || formError) && (
          <div className="border border-red-400/30 bg-red-500/10 text-red-200 py-2.5 px-3.5 rounded-xl text-[13px] mb-4 backdrop-blur-sm">
            ⚠️ {formError || error}
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-[1px] text-white/80">Full Name *</label>
              <input className={inputClass} type="text" placeholder="John Doe" value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-[1px] text-white/80">Phone</label>
              <input className={inputClass} type="tel" placeholder="+1 234 567 890" value={form.phone} onChange={e => set('phone', e.target.value)} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold uppercase tracking-[1px] text-white/80">Email Address *</label>
            <input className={inputClass} type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-[1px] text-white/80">Password *</label>
              <div className="relative">
                <input className={`${inputClass} pr-11`} type={showPass ? 'text' : 'password'} placeholder="Min. 6 characters" value={form.password} onChange={e => set('password', e.target.value)} required />
                <button type="button" role="button" className="absolute right-3.5 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer flex p-0 shadow-none text-white/70 hover:text-white !transform-none" onClick={() => setShowPass(p => !p)}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-[1px] text-white/80">Confirm Password *</label>
              <input className={`${inputClass} ${form.confirmPassword && form.password !== form.confirmPassword ? 'border-red-400' : ''}`} type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} required />
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            role="button" 
            className="w-full py-3.5 mt-2 text-[15px] font-bold rounded-xl border border-white/20 bg-card text-white flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 !transform-none active:scale-98" 
            disabled={loading}
          >
            {loading ? <span>Creating account...</span> : <><UserPlus size={16} /> Create Account</>}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-5 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/20"></div>
          </div>
          <span className="relative bg-card px-3 text-[12px] uppercase text-white/60 tracking-wider">
            OR
          </span>
        </div>

        {/* Guest Login Button */}
        <button
          type="button"
          onClick={handleGuestLogin}
          disabled={loading}
          className="w-full py-3 text-[14px] font-semibold rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
        >
          <UserCheck size={16} /> Continue as Guest
        </button>

        <p className="text-center text-[14px] mt-5 text-white/80">
          Already have an account?{' '}
          <Link to="/login" state={{ from: fromPath }} className="font-bold text-white no-underline hover:underline transition-all ml-1 border-b border-white pb-0.5">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
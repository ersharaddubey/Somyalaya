import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, LogIn, UserCheck } from 'lucide-react';
import { loginUser, registerUser, clearError } from '../../redux/authSlice';

const ROLE_REDIRECTS = {
  admin: '/admin/dashboard',
  customer: '/customer/dashboard',
  designer: '/designer/dashboard',
  guest: '/customer/dashboard'
};

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation(); // Hook to intercept navigation memory
  
  const { loading, error, user } = useSelector(s => s.auth);
  const [form, setForm] = useState({
    email: '',
    password: ''
  });
  const [showPass, setShowPass] = useState(false);

  // Capture where the user originally came from
  const fromPath = location.state?.from;

  useEffect(() => {
    if (user) {
      // If they were redirected from checkout/cart/product, bypass dashboards
      if (fromPath) {
        navigate(fromPath, { replace: true });
        return;
      }

      navigate(ROLE_REDIRECTS[user.role] || '/', { replace: true });
    }
  }, [user, navigate, fromPath]);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleSubmit = e => {
    e.preventDefault();
    if (!form.email || !form.password) return;
    dispatch(loginUser(form));
  };

  // Quick Guest Login Function
  const handleGuestLogin = () => {
    const guestData = {
      name: 'Guest User',
      email: `guest_${Date.now()}@somyalaya.com`,
      phone: '',
      password: 'GuestPassword123',
      role: 'customer'
    };
    dispatch(registerUser(guestData));
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 font-sans">
      <div className="bg-card border backdrop-blur-xl rounded-[20px] p-10 w-full max-w-[420px]">        
        <h2 className="text-[22px] font-bold mb-1 text-center tracking-wide">Welcome Back</h2>
        <p className="text-sm text-center mb-6">Sign in to your account</p>

        {error && (
          <div className="border py-2.5 px-3.5 rounded-md text-[13px] mb-4">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-[0.8px]">
              Email Address
            </label>
            <input 
              className="py-2.5 px-3.5 border rounded-md text-[15px] outline-none transition-colors w-full box-border" 
              type="email" 
              placeholder="you@example.com" 
              value={form.email} 
              onChange={e => setForm({ ...form, email: e.target.value })} 
              required 
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-[0.8px]">
              Password
            </label>
            <div className="relative">
              <input 
                className="py-2.5 pl-3.5 pr-11 border rounded-md text-[15px] outline-none transition-colors w-full box-border" 
                type={showPass ? 'text' : 'password'} 
                placeholder="••••••••" 
                value={form.password} 
                onChange={e => setForm({ ...form, password: e.target.value })} 
                required 
              />
              <button 
                type="button" 
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer flex p-0" 
                onClick={() => setShowPass(p => !p)}
                aria-label={showPass ? "Hide password" : "Show password"}
              >
                {showPass ? <EyeOff size={16} className="transition-colors" /> : <Eye size={16} className="transition-colors" />}
              </button>
            </div>
          </div>

          <div className="text-right -mt-2">
            <Link to="/forgot-password" className="text-[13px] no-underline hover:underline transition-colors">
              Forgot password?
            </Link>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="flex items-center justify-center gap-2 bg-card border rounded-lg p-3.5 text-base font-semibold cursor-pointer mt-1 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? <span>Signing in<span className="animate-pulse">...</span></span> : <><LogIn size={16} /> Sign In</>}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-5 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/20"></div>
          </div>
          <span className="relative bg-card px-3 text-[11px] uppercase tracking-wider text-opacity-60">
            OR
          </span>
        </div>

        {/* Guest Login Button */}
        <button
          type="button"
          onClick={handleGuestLogin}
          disabled={loading}
          className="w-full py-3 text-[14px] font-semibold rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50"
        >
          <UserCheck size={16} /> Continue as Guest
        </button>

        <p className="text-center text-sm mt-5">
          Don't have an account?{' '}
          <Link to="/register" state={{ from: fromPath }} className="no-underline font-semibold hover:underline">
            Create one
          </Link>
        </p>

        {/* Quick Demo Credentials */}
        <div className="mt-5 p-3.5 rounded-lg border">
          <p className="text-[11px] uppercase tracking-wider text-center mb-2.5">
            Select who you are 
          </p>
          <div className="flex gap-2 justify-center">
            {[
              { role: 'Customer', email: 'customer@somyalaya.com', pass: 'Customer@123' },
              { role: 'Designer', email: 'designer@somyalaya.com', pass: 'Admin@123' },
              { role: 'Admin', email: 'admin@somyalaya.com', pass: 'Admin@123' }
            ].map(d => (
              <button 
                key={d.role} 
                type="button"
                className="flex-1 p-1.5 border rounded-md bg-card text-[12px] cursor-pointer transition-all" 
                onClick={() => setForm({ email: d.email, password: d.pass })}
              >
                {d.role}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
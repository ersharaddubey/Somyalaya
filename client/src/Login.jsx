import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { loginUser, clearError } from '../../redux/authSlice';

const ROLE_REDIRECTS = {
  admin: '/admin/dashboard',
  customer: '/customer/dashboard',
  designer: '/designer/dashboard'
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
      // SEQUENCE FIX: If they were redirected from checkout/cart/product, bypass dashboards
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
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer flex p-0" onClick={() => setShowPass(p => !p)}>
                {showPass ? <EyeOff size={16} className="transition-colors" /> : <Eye size={16} className="transition-colors" />}
              </button>
            </div>
          </div>

          <div className="text-right -mt-2">
            <Link to="/forgot-password" className="text-[13px] no-underline hover:underline transition-colors">
              Forgot password?
            </Link>
          </div>

          <button type="submit" disabled={loading} className="flex items-center justify-center gap-2 bg-card border-none rounded-lg p-3.5 text-base font-semibold cursor-pointer mt-1 transition-all bg-card active:scale-[0.98] disabled:opacity-50">
            {loading ? <span>Signing in<span className="animate-pulse">...</span></span> : <><LogIn size={16} /> Sign In</>}
          </button>
        </form>

        <p className="text-center text-sm mt-5">
          Don't have an account?{' '}
          {/* Keep the sequence forwarding intact if they bounce out to register instead */}
          <Link to="/register" state={{ from: fromPath }} className="no-underline font-semibold hover:underline">
            Create one
          </Link>
        </p>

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
                className="flex-1 p-1.5 border rounded-md bg-card text-[12px] cursor-pointer bg-card transition-all" 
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
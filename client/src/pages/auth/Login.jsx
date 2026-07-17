import React, { useState, useEffect } from 'react';
<<<<<<< HEAD
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { loginUser, clearError } from '../../redux/authSlice';

=======
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { loginUser, clearError } from '../../redux/authSlice';
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
const ROLE_REDIRECTS = {
  admin: '/admin/dashboard',
  customer: '/customer/dashboard',
  designer: '/designer/dashboard'
};
<<<<<<< HEAD

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation(); // Hook to intercept navigation memory
  
  const { loading, error, user } = useSelector(s => s.auth);
=======
export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    loading,
    error,
    user
  } = useSelector(s => s.auth);
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
  const [form, setForm] = useState({
    email: '',
    password: ''
  });
  const [showPass, setShowPass] = useState(false);
<<<<<<< HEAD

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

=======
  useEffect(() => {
    if (user) navigate(ROLE_REDIRECTS[user.role] || '/', {
      replace: true
    });
  }, [user, navigate]);
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
  const handleSubmit = e => {
    e.preventDefault();
    if (!form.email || !form.password) return;
    dispatch(loginUser(form));
  };
<<<<<<< HEAD

  return (
    <div className="min-h-screen flex items-center justify-center p-5 font-sans">
=======
  return <div className="min-h-screen flex items-center justify-center p-5 font-sans">
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
      <div className="bg-glass-staging border border-glass-light shadow-glass-depth backdrop-blur-xl rounded-[20px] p-10 w-full max-w-[420px]">        
        <h2 className="text-[22px] font-bold text-white mb-1 text-center tracking-wide">Welcome Back</h2>
        <p className="text-sm text-white/60 text-center mb-6">Sign in to your account</p>

<<<<<<< HEAD
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-200 py-2.5 px-3.5 rounded-md text-[13px] mb-4">
            ⚠️ {error}
          </div>
        )}
=======
        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-200 py-2.5 px-3.5 rounded-md text-[13px] mb-4">
            ⚠️ {error}
          </div>}
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold text-white/70 uppercase tracking-[0.8px]">
              Email Address
            </label>
<<<<<<< HEAD
            <input 
              className="py-2.5 px-3.5 bg-black/20 border border-glass-subtle rounded-md text-[15px] outline-none text-white transition-colors focus:border-white/40 w-full box-border" 
              type="email" 
              placeholder="you@example.com" 
              value={form.email} 
              onChange={e => setForm({ ...form, email: e.target.value })} 
              required 
            />
          </div>

=======
            <input className="py-2.5 px-3.5 bg-black/20 border border-glass-subtle rounded-md text-[15px] outline-none text-white transition-colors focus:border-white/40 w-full box-border" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({
            ...form,
            email: e.target.value
          })} required />
          </div>

          
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold text-white/70 uppercase tracking-[0.8px]">
              Password
            </label>
            <div className="relative">
<<<<<<< HEAD
              <input 
                className="py-2.5 pl-3.5 pr-11 bg-black/20 border border-glass-subtle rounded-md text-[15px] outline-none text-white transition-colors focus:border-white/40 w-full box-border" 
                type={showPass ? 'text' : 'password'} 
                placeholder="••••••••" 
                value={form.password} 
                onChange={e => setForm({ ...form, password: e.target.value })} 
                required 
              />
=======
              <input className="py-2.5 pl-3.5 pr-11 bg-black/20 border border-glass-subtle rounded-md text-[15px] outline-none text-white transition-colors focus:border-white/40 w-full box-border" type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={e => setForm({
              ...form,
              password: e.target.value
            })} required />
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer flex p-0" onClick={() => setShowPass(p => !p)}>
                {showPass ? <EyeOff size={16} className="text-white/60 hover:text-white transition-colors" /> : <Eye size={16} className="text-white/60 hover:text-white transition-colors" />}
              </button>
            </div>
          </div>

<<<<<<< HEAD
=======
          
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
          <div className="text-right -mt-2">
            <Link to="/forgot-password" className="text-[13px] text-white/70 no-underline hover:text-white hover:underline transition-colors">
              Forgot password?
            </Link>
          </div>

<<<<<<< HEAD
=======
          
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
          <button type="submit" disabled={loading} className="flex items-center justify-center gap-2 bg-white text-[#152530] border-none rounded-lg p-3.5 text-base font-semibold cursor-pointer mt-1 transition-all hover:bg-white/90 active:scale-[0.98] disabled:opacity-50">
            {loading ? <span>Signing in<span className="animate-pulse">...</span></span> : <><LogIn size={16} /> Sign In</>}
          </button>
        </form>

        <p className="text-center text-sm text-white/60 mt-5">
          Don't have an account?{' '}
<<<<<<< HEAD
          {/* Keep the sequence forwarding intact if they bounce out to register instead */}
          <Link to="/register" state={{ from: fromPath }} className="text-white no-underline font-semibold hover:underline">
=======
          <Link to="/register" className="text-white no-underline font-semibold hover:underline">
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
            Create one
          </Link>
        </p>

<<<<<<< HEAD
=======
        
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
        <div className="mt-5 p-3.5 bg-black/10 rounded-lg border border-glass-subtle">
          <p className="text-[11px] text-white/50 uppercase tracking-wider text-center mb-2.5">
            Demo Credentials
          </p>
          <div className="flex gap-2 justify-center">
<<<<<<< HEAD
            {[
              { role: 'Customer', email: 'customer@demo.com', pass: 'demo123' },
              { role: 'Designer', email: 'designer@demo.com', pass: 'demo123' },
              { role: 'Admin', email: 'admin@demo.com', pass: 'demo123' }
            ].map(d => (
              <button 
                key={d.role} 
                className="flex-1 p-1.5 border border-glass-subtle rounded-md bg-white/5 text-[12px] text-white/80 cursor-pointer hover:bg-white/10 hover:text-white transition-all" 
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
=======
            {[{
            role: 'Customer',
            email: 'customer@demo.com',
            pass: 'demo123'
          }, {
            role: 'Designer',
            email: 'designer@demo.com',
            pass: 'demo123'
          }, {
            role: 'Admin',
            email: 'admin@demo.com',
            pass: 'demo123'
          }].map(d => <button key={d.role} className="flex-1 p-1.5 border border-glass-subtle rounded-md bg-white/5 text-[12px] text-white/80 cursor-pointer hover:bg-white/10 hover:text-white transition-all" onClick={() => setForm({
            email: d.email,
            password: d.pass
          })}>
                {d.role}
              </button>)}
          </div>
        </div>
      </div>
    </div>;
}
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6

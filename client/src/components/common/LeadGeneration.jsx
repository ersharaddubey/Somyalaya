import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, Loader2, ArrowRight, ArrowLeft, Eye, EyeOff, LogIn, UserPlus } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, loginUser, loadUser, clearError } from '../../redux/authSlice';
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const QUOTE_CITIES = ['Ahmedabad', 'Bengaluru', 'Chennai', 'Delhi', 'Hyderabad', 'Kolkata', 'Lucknow', 'Mumbai', 'Pune', 'Noida', 'Gurgaon', 'Jaipur', 'Surat', 'Indore', 'Kochi', 'Chandigarh', 'Nagpur', 'Visakhapatnam', 'Bhopal', 'Patna'];
const PROPERTY_TYPES = ['Studio Apartment', 'Living Room', 'Kitchen', 'Bathroom', 'Balcony', 'Study / Home Office', 'Duplex Apartment', 'Penthouse', 'Independent House / Bungalow', 'Villa', 'Row House', 'Farmhouse', 'Builder Floor', 'Corporate Office', 'Co-working Space', 'Showroom', 'Restaurant / Café', 'Salon / Spa', 'Clinic', 'Boutique / Retail Store', 'Hotel / Hospitality', 'Shop-cum-Residence', 'Other'];
const PROPERTY_ROOM_MAP = {
  'Studio Apartment': ['Living Room', 'Kitchen', 'Bathroom', 'Balcony', 'Study / Home Office'],
  'Duplex Apartment': ['Living Room', 'Kitchen', 'Master Bedroom', 'Bedroom 2', 'Bedroom 3', 'Bathroom', 'Dining Area', 'Balcony', 'Pooja Room', 'Home Theatre', 'Study / Home Office'],
  'Penthouse': ['Living Room', 'Kitchen', 'Master Bedroom', 'Bedroom 2', 'Bedroom 3', 'Bathroom', 'Dining Room', 'Terrace / Sky Deck', 'Bar / Lounge Area', 'Home Theatre', 'Pooja Room', 'Study / Home Office'],
  'Independent House / Bungalow': ['Living Room', 'Kitchen', 'Master Bedroom', 'Bedroom 2', 'Bedroom 3', 'Bathroom', 'Dining Room', 'Pooja Room', 'Kids Room', 'Study / Home Office', 'Garage / Parking', 'Garden / Outdoor', 'Terrace / Rooftop', 'Staircase / Foyer', 'Store Room', 'Servant Quarter'],
  'Villa': ['Living Room', 'Kitchen', 'Master Bedroom', 'Bedroom 2', 'Bedroom 3', 'Bathroom', 'Dining Room', 'Pooja Room', 'Kids Room', 'Study / Home Office', 'Garden / Outdoor', 'Terrace / Rooftop', 'Garage / Parking', 'Swimming Pool Area', 'Servant Quarter'],
  'Row House': ['Living Room', 'Kitchen', 'Master Bedroom', 'Bedroom 2', 'Bathroom', 'Dining Room', 'Pooja Room', 'Terrace / Rooftop', 'Store Room'],
  'Farmhouse': ['Living Room', 'Kitchen', 'Master Bedroom', 'Bedroom 2', 'Bedroom 3', 'Bathroom', 'Dining Room', 'Garden / Outdoor', 'Terrace / Rooftop', 'Garage / Parking', 'Swimming Pool Area', 'Servant Quarter'],
  'Builder Floor': ['Living Room', 'Kitchen', 'Master Bedroom', 'Bedroom 2', 'Bedroom 3', 'Bathroom', 'Dining Area', 'Balcony', 'Pooja Room', 'Study / Home Office'],
  'Corporate Office': ['Reception / Lobby', 'Open Work Area', 'Private Cabin', 'Conference Room', 'Meeting Room', 'Pantry / Break Room', 'Waiting Area', 'Restroom', 'Server Room'],
  'Co-working Space': ['Reception / Lobby', 'Open Work Area', 'Private Cabin', 'Meeting Room', 'Pantry / Break Room', 'Lounge Area', 'Restroom'],
  'Showroom': ['Display Area', 'Billing Counter', 'Trial Room', 'Storage Room', 'Restroom', 'Reception'],
  'Restaurant / Café': ['Dining Area', 'Kitchen', 'Bar / Counter', 'Reception', 'Outdoor Seating', 'Restroom'],
  'Salon / Spa': ['Reception', 'Styling Area', 'Wash Area', 'Treatment Room', 'Waiting Lounge', 'Restroom'],
  'Clinic': ['Waiting Room', 'Reception', 'Consultation Room', 'Examination Room', 'Restroom'],
  'Boutique / Retail Store': ['Display Area', 'Trial Room', 'Billing Counter', 'Storage Room', 'Restroom'],
  'Hotel / Hospitality': ['Lobby', 'Guest Room', 'Suite', 'Restaurant Area', 'Banquet Hall', 'Gym', 'Pool Area', 'Restroom'],
  'Shop-cum-Residence': ['Shop / Display Area', 'Living Room', 'Kitchen', 'Bedroom', 'Bathroom', 'Store Room'],
  'Other': ['Living Room', 'Kitchen', 'Bedroom', 'Bathroom', 'Dining Area', 'Study / Home Office', 'Other']
};
const TIMELINES = ['Immediately', 'Within 1 month', '1–3 months', '3–6 months', 'Just exploring'];
const BUDGET_RANGES = [{
  label: '₹0 – ₹2.5L',
  pkg: 'Essentials'
}, {
  label: '₹2.5L – ₹5L',
  pkg: 'Essentials'
}, {
  label: '₹5L – ₹7.5L',
  pkg: 'Essentials'
}, {
  label: '₹7.5L – ₹10L',
  pkg: 'Essentials'
}, {
  label: '₹10L – ₹12.5L',
  pkg: 'Essentials'
}, {
  label: '₹12.5L – ₹15L',
  pkg: 'Essentials'
}, {
  label: '₹15L – ₹17.5L',
  pkg: 'Essentials'
}, {
  label: '₹17.5L – ₹20L',
  pkg: 'Essentials'
}, {
  label: '₹20L – ₹22.5L',
  pkg: 'Essentials'
}, {
  label: '₹22.5L – ₹25L',
  pkg: 'Essentials'
}, {
  label: '₹25L – ₹27.5L',
  pkg: 'Essentials'
}, {
  label: '₹27.5L – ₹30L',
  pkg: 'Essentials'
}, {
  label: '₹30L – ₹35L',
  pkg: 'Premium'
}, {
  label: '₹35L – ₹40L',
  pkg: 'Premium'
}, {
  label: '₹40L – ₹45L',
  pkg: 'Premium'
}, {
  label: '₹45L – ₹50L',
  pkg: 'Premium'
}, {
  label: '₹50L – ₹55L',
  pkg: 'Premium'
}, {
  label: '₹55L – ₹60L',
  pkg: 'Premium'
}, {
  label: '₹60L – ₹65L',
  pkg: 'Premium'
}, {
  label: '₹65L – ₹70L',
  pkg: 'Premium'
}, {
  label: '₹70L – ₹75L',
  pkg: 'Premium'
}, {
  label: '₹75L – ₹80L',
  pkg: 'Premium'
}, {
  label: '₹80L – ₹85L',
  pkg: 'Premium'
}, {
  label: '₹85L – ₹90L',
  pkg: 'Premium'
}, {
  label: '₹90L – ₹1Cr',
  pkg: 'Luxe'
}, {
  label: '₹1Cr – ₹1.1Cr',
  pkg: 'Luxe'
}, {
  label: '₹1.1Cr – ₹1.2Cr',
  pkg: 'Luxe'
}, {
  label: '₹1.2Cr – ₹1.3Cr',
  pkg: 'Luxe'
}, {
  label: '₹1.3Cr – ₹1.4Cr',
  pkg: 'Luxe'
}, {
  label: '₹1.4Cr – ₹1.5Cr',
  pkg: 'Luxe'
}, {
  label: '₹1.5Cr – ₹1.6Cr',
  pkg: 'Luxe'
}, {
  label: '₹1.6Cr – ₹1.7Cr',
  pkg: 'Luxe'
}, {
  label: '₹1.7Cr – ₹1.8Cr',
  pkg: 'Luxe'
}, {
  label: '₹1.8Cr – ₹1.9Cr',
  pkg: 'Luxe'
}, {
  label: '₹1.9Cr – ₹2Cr',
  pkg: 'Luxe'
}, {
  label: '₹2Cr+',
  pkg: 'Luxe'
}];
const PACKAGES = [{
  id: 'Essentials',
  stars: 1,
  range: '₹0 – ₹30L',
  tagline: 'Our base package with essential solutions for all your home interiors needs.',
  features: ['Affordable pricing', 'Convenient designs', 'Basic accessories']
}, {
  id: 'Premium',
  stars: 2,
  range: '₹30L – ₹90L',
  tagline: 'Our superior package offering solutions to take your interiors to the next level.',
  features: ['Mid-range pricing', 'Premium designs', 'Wide range of accessories']
}, {
  id: 'Luxe',
  stars: 3,
  range: '₹90L+',
  tagline: 'Our high-end package for the ultimate home interiors experience.',
  features: ['Elite pricing', 'Lavish designs', 'Extensive range of accessories']
}];
const STEPS = [{
  label: 'City',
  num: 1
}, {
  label: 'Scope',
  num: 2
}, {
  label: 'Package',
  num: 3
}, {
  label: 'Budget',
  num: 4
}, {
  label: 'Property',
  num: 5
}, {
  label: 'Rooms',
  num: 6
}, {
  label: 'Timeline',
  num: 7
}, {
  label: 'Account',
  num: 8
}];
const DEFAULT_ROOMS = {
  'Living Room': 1,
  'Kitchen': 1,
  'Bedroom': 1,
  'Bathroom': 1,
  'Dining Area': 1
};
const ROLES = [{
  value: 'customer',
  label: '🏠 Customer',
  desc: 'I want to design my space'
}, {
  value: 'designer',
  label: '✏️ Designer',
  desc: 'I offer design services'
}];
const Star = ({
  filled
}) => <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" className="">
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
  </svg>;
export default function LeadGeneration({
  isOpen,
  onClose,
  source
}) {
  const dispatch = useDispatch();
  const {
    user,
    token,
    loading: authLoading,
    error: authError
  } = useSelector(s => s.auth);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [form, setForm] = useState({
    city: '',
    propertyType: '',
    budget: '',
    timeline: '',
    name: '',
    phone: '',
    email: '',
    whatsapp: true
  });
  const [scope, setScope] = useState('');
  const [pkg, setPkg] = useState('');
  const [rooms, setRooms] = useState(DEFAULT_ROOMS);
  const [authMode, setAuthMode] = useState('register');
  const [showPass, setShowPass] = useState(false);
  const [accountForm, setAccountForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'customer'
  });
  const [accountFormError, setAccountFormError] = useState('');
  const [pendingAutoSubmit, setPendingAutoSubmit] = useState(false);
  const set = (k, v) => setForm(p => ({
    ...p,
    [k]: v
  }));
  const setAccount = (k, v) => setAccountForm(p => ({
    ...p,
    [k]: v
  }));
  useEffect(() => {
    if (!isOpen) return;
    if (token && !user && !authChecked) {
      setAuthChecked(true);
      dispatch(loadUser());
    } else if (!token) {
      setAuthChecked(true);
    }
  }, [isOpen, token, user, authChecked, dispatch]);
  useEffect(() => {
    if (isOpen) dispatch(clearError());
  }, [isOpen, dispatch]);
  useEffect(() => {
    if (user && pendingAutoSubmit) {
      setPendingAutoSubmit(false);
      submitLead(user);
    }
  }, [user, pendingAutoSubmit]);
  const selectBudget = (budgetLabel, autoPkg) => {
    set('budget', budgetLabel);
    if (!pkg || pkg !== autoPkg) setPkg(autoPkg);
  };
  const handlePropertySelect = pt => {
    set('propertyType', pt);
    const roomList = PROPERTY_ROOM_MAP[pt] || Object.keys(DEFAULT_ROOMS);
    const defaultRooms = {};
    roomList.forEach(r => {
      defaultRooms[r] = 1;
    });
    setRooms(defaultRooms);
  };
  const adjustRoom = (room, delta) => {
    setRooms(prev => {
      const next = (prev[room] || 0) + delta;
      if (next <= 0) {
        const copy = {
          ...prev
        };
        delete copy[room];
        return copy;
      }
      return {
        ...prev,
        [room]: next
      };
    });
  };
  const resetAll = () => {
    setStep(1);
    setDone(false);
    setError('');
    setForm({
      city: '',
      propertyType: '',
      budget: '',
      timeline: '',
      name: '',
      phone: '',
      email: '',
      whatsapp: true
    });
    setScope('');
    setPkg('');
    setRooms(DEFAULT_ROOMS);
    setAuthMode('register');
    setAccountForm({
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      role: 'customer'
    });
    setAccountFormError('');
    setPendingAutoSubmit(false);
  };
  const handleClose = () => {
    onClose();
    setTimeout(resetAll, 300);
  };
  const canNext = () => {
    if (step === 1) return !!form.city;
    if (step === 2) return !!scope;
    if (step === 3) return !!pkg;
    if (step === 4) return !!form.budget;
    if (step === 5) return !!form.propertyType;
    if (step === 6) return Object.keys(rooms).length > 0;
    if (step === 7) return !!form.timeline;
    return false;
  };
  const submitLead = async loggedInUser => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        name: loggedInUser?.name || form.name,
        phone: loggedInUser?.phone || form.phone,
        email: loggedInUser?.email || form.email,
        scope,
        rooms,
        package: pkg,
        source
      };
      const res = await fetch(`${API_BASE}/api/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error();
      setDone(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  const handleAfterTimeline = () => {
    if (user) {
      submitLead(user);
    } else {
      setStep(8);
    }
  };
  const handleAccountSubmit = e => {
    e.preventDefault();
    setAccountFormError('');
    dispatch(clearError());
    if (authMode === 'login') {
      if (!accountForm.email || !accountForm.password) {
        setAccountFormError('Email aur password dono bharo');
        return;
      }
      setPendingAutoSubmit(true);
      dispatch(loginUser({
        email: accountForm.email,
        password: accountForm.password
      }));
    } else {
      if (!accountForm.name || !accountForm.email || !accountForm.password) {
        return setAccountFormError('Saari zaroori fields bharo');
      }
      if (accountForm.password.length < 6) {
        return setAccountFormError('chahiye	Password must be at least 6 characters');
      }
      if (accountForm.password !== accountForm.confirmPassword) {
        return setAccountFormError('Passwords do not match');
      }
      setPendingAutoSubmit(true);
      dispatch(registerUser({
        name: accountForm.name,
        email: accountForm.email,
        phone: accountForm.phone,
        password: accountForm.password,
        role: accountForm.role
      }));
    }
  };
  const filteredBudgets = pkg ? BUDGET_RANGES.filter(b => b.pkg === pkg) : BUDGET_RANGES;
  const availableRooms = form.propertyType ? PROPERTY_ROOM_MAP[form.propertyType] || Object.keys(DEFAULT_ROOMS) : Object.keys(DEFAULT_ROOMS);
  const checkingAuth = !!token && !user && authLoading;
  return <AnimatePresence>
      {isOpen && <motion.div initial={{
      opacity: 0
    }} animate={{
      opacity: 1
    }} exit={{
      opacity: 0
    }} className="fixed inset-0 bg-ink/60 z-[70] flex items-center justify-center p-4 " onClick={handleClose}>
          <motion.div initial={{
        scale: 0.92,
        opacity: 0,
        y: 20
      }} animate={{
        scale: 1,
        opacity: 1,
        y: 0
      }} exit={{
        scale: 0.92,
        opacity: 0,
        y: 20
      }} transition={{
        type: 'spring',
        damping: 24,
        stiffness: 280
      }} className="relative max-w-xl w-full rounded-2xl overflow-hidden bg-surface text-ink border border-line shadow-2xl" onClick={e => e.stopPropagation()}>
            <button onClick={handleClose} className="absolute top-4 right-4 z-10 p-2 bg-surface-soft text-ink border border-line rounded-full transition hover:bg-brand-soft">
              <X size={20} className="" />
            </button>

            {done ? <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
                <motion.div initial={{
            scale: 0
          }} animate={{
            scale: 1
          }} transition={{
            type: 'spring',
            damping: 14,
            stiffness: 260
          }}>
                  <CheckCircle size={56} className="mb-4" />
                </motion.div>
                <h3 className="text-2xl font-bold mb-2">Quote Request Sent!</h3>
                <p className="text-sm mb-1">Package: <strong className="">{pkg}</strong></p>
                <p className="text-sm mb-1">Budget: <strong className="">{form.budget}</strong></p>
                <p className="text-sm">Our designer will call you within 24 hours.</p>
                <button onClick={handleClose} className="sy-button-primary mt-8 px-8 py-3 text-[11px] font-bold uppercase tracking-[0.2em] transition-all">
                  Close
                </button>
              </div> : <>
                
                <div className="px-8 pt-8 pb-3">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] mb-1">Free Quote</p>
                  <h2 className="text-2xl font-black tracking-tight">Get a Personalised Quote</h2>
                  {source && <p className="text-xs font-semibold mt-1 truncate">For: {source}</p>}
                </div>

                
                <div className="px-8 pb-5">
                  <div className="flex items-center">
                    {STEPS.map((s, i) => <React.Fragment key={s.num}>
                        <div className="flex flex-col items-center">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${step > s.num ? 'bg-brand text-surface border border-brand font-black' : step === s.num ? 'bg-brand-soft text-brand border border-brand ring-2 ring-accent/20 font-black' : 'bg-surface-soft text-muted border border-line'}`}>
                            {step > s.num ? '✓' : s.num}
                          </div>
                          <span className={`text-[9px] mt-1 font-bold hidden sm:block ${step === s.num ? 'text-brand' : 'text-muted'}`}>
                            {s.label}
                          </span>
                        </div>
                        {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mb-3 transition-all ${step > s.num ? 'bg-brand' : 'bg-line'}`} />}
                      </React.Fragment>)}
                  </div>
                  <p className="text-[10px] font-extrabold text-right mt-1">{step} / {STEPS.length}</p>
                </div>

                
                <div className="px-8 pb-4 min-h-[260px]">
                  <AnimatePresence mode="wait">

                    
                    {step === 1 && <motion.div key="s1" initial={{
                opacity: 0,
                x: 20
              }} animate={{
                opacity: 1,
                x: 0
              }} exit={{
                opacity: 0,
                x: -20
              }} transition={{
                duration: 0.2
              }}>
                        <p className="text-sm font-bold mb-3">Select your city</p>
                        <div className="grid grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                          {QUOTE_CITIES.map(c => <button key={c} onClick={() => set('city', c)} className={`px-3 py-2.5 rounded-lg text-xs font-bold border transition-all flex items-center justify-between group ${form.city === c ? 'bg-brand-soft border-brand text-brand shadow-sm font-black' : 'bg-surface text-ink border-line hover:bg-surface-soft'}`}>
                              <span className="truncate">{c}</span>
                              <span className={`w-4 h-4 rounded-full border flex items-center justify-center ml-2 shrink-0 transition-all ${form.city === c ? 'border-brand bg-brand' : 'border-line group-hover:border-brand'}`}>
                                {form.city === c && <span className="w-1.5 h-1.5 rounded-full bg-surface" />}
                              </span>
                            </button>)}
                        </div>
                      </motion.div>}

                    
                    {step === 2 && <motion.div key="s2" initial={{
                opacity: 0,
                x: 20
              }} animate={{
                opacity: 1,
                x: 0
              }} exit={{
                opacity: 0,
                x: -20
              }} transition={{
                duration: 0.2
              }}>
                        <p className="text-base font-black mb-1">Scope of work</p>
                        <p className="text-sm font-medium mb-4">What kind of project is this?</p>
                        <div className="space-y-3">
                          {[{
                    id: 'new-home',
                    label: 'Interiors for new home'
                  }, {
                    id: 'renovation',
                    label: 'Renovation of existing home'
                  }].map(opt => <button key={opt.id} onClick={() => setScope(opt.id)} className={`w-full text-left px-5 py-4 rounded-xl border font-bold transition-all flex items-center gap-3 text-sm ${scope === opt.id ? 'bg-brand-soft border-brand text-brand font-black' : 'bg-surface text-ink border-line hover:bg-surface-soft'}`}>
                              <span className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${scope === opt.id ? 'border-brand' : 'border-line'}`}>
                                {scope === opt.id && <span className="w-2 h-2 rounded-full bg-surface" />}
                              </span>
                              {opt.label}
                            </button>)}
                        </div>
                      </motion.div>}

                    
{step === 3 && <motion.div key="s3" initial={{
                opacity: 0,
                x: 20
              }} animate={{
                opacity: 1,
                x: 0
              }} exit={{
                opacity: 0,
                x: -20
              }} transition={{
                duration: 0.2
              }}>
    <p className="text-base font-black mb-1">Choose your package</p>
    <p className="text-xs font-medium mb-4">Budget range will be shown based on your selection</p>
    
    {}
    <div className="grid grid-cols-3 gap-3 items-stretch">
      {PACKAGES.map(p => {
                    const isSelected = pkg === p.id;
                    return <button key={p.id} onClick={() => {
                      setPkg(p.id);
                      set('budget', '');
                    }} className={`text-left p-3 rounded-xl border transition-all relative flex flex-col ${isSelected ? 'bg-brand-soft border-brand text-brand shadow-sm' : 'bg-surface text-ink border-line hover:bg-surface-soft'}`}>
            <div className="flex items-start justify-between mb-2 mt-1">
              <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? ' bg-surface' : ''}`}>
                {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-surface" />}
              </div>
              <div className="flex gap-0.5">
                {Array.from({
                            length: 3
                          }).map((_, i) => <Star key={i} filled={i < p.stars} />)}
              </div>
            </div>
            
            <p className="text-sm font-black mb-0.5">{p.id}</p>
            <p className="text-[10px] font-bold mb-2 opacity-80">{p.range}</p>
            <p className="text-[10px] font-medium leading-relaxed mb-4 flex-grow">{p.tagline}</p>
            
            <ul className="space-y-1 border-t pt-2 mt-auto">
              {p.features.map((f, i) => <li key={i} className="flex items-center gap-1 text-[9px] font-semibold opacity-90">
                  <CheckCircle size={9} className="shrink-0" /> {f}
                </li>)}
            </ul>
          </button>;
                  })}
    </div>
  </motion.div>}

                    
                    {step === 4 && <motion.div key="s4" initial={{
                opacity: 0,
                x: 20
              }} animate={{
                opacity: 1,
                x: 0
              }} exit={{
                opacity: 0,
                x: -20
              }} transition={{
                duration: 0.2
              }}>
                        <p className="text-sm font-bold mb-1">Select your budget range</p>
                        <p className="text-xs font-bold mb-3">
                          Showing ranges for <span className="underline font-black">{pkg}</span> package
                        </p>
                        <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                          {filteredBudgets.map(b => <button key={b.label} onClick={() => selectBudget(b.label, b.pkg)} className={`px-3 py-2.5 rounded-lg text-xs font-bold border text-left transition-all flex items-center justify-between group ${form.budget === b.label ? 'bg-brand-soft border-brand text-brand font-black shadow-sm' : 'bg-surface text-ink border-line hover:bg-surface-soft'}`}>
                              <span>{b.label}</span>
                              <span className={`w-4 h-4 rounded-full border flex items-center justify-center ml-2 shrink-0 transition-all ${form.budget === b.label ? 'border-brand bg-brand' : 'border-line group-hover:border-brand'}`}>
                                {form.budget === b.label && <span className="w-1.5 h-1.5 rounded-full bg-surface" />}
                              </span>
                            </button>)}
                        </div>
                      </motion.div>}

                    
                    {step === 5 && <motion.div key="s5" initial={{
                opacity: 0,
                x: 20
              }} animate={{
                opacity: 1,
                x: 0
              }} exit={{
                opacity: 0,
                x: -20
              }} transition={{
                duration: 0.2
              }}>
                        <p className="text-sm font-bold mb-3">Property type</p>
                        <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                          {PROPERTY_TYPES.map(pt => <button key={pt} onClick={() => handlePropertySelect(pt)} className={`px-3 py-2.5 rounded-lg text-xs font-bold border text-left transition-all flex items-center justify-between group ${form.propertyType === pt ? 'bg-brand-soft border-brand text-brand font-black' : 'bg-surface text-ink border-line hover:bg-surface-soft'}`}>
                              <span className="truncate pr-2">{pt}</span>
                              <span className={`w-4 h-4 rounded-full border flex items-center justify-center ml-2 shrink-0 transition-all ${form.propertyType === pt ? 'border-brand bg-brand' : 'border-line group-hover:border-brand'}`}>
                                {form.propertyType === pt && <span className="w-1.5 h-1.5 rounded-full bg-surface" />}
                              </span>
                            </button>)}
                        </div>
                      </motion.div>}

                    
                    {step === 6 && <motion.div key="s6" initial={{
                opacity: 0,
                x: 20
              }} animate={{
                opacity: 1,
                x: 0
              }} exit={{
                opacity: 0,
                x: -20
              }} transition={{
                duration: 0.2
              }}>
                        <p className="text-base font-black mb-1">Rooms to design</p>
                        <p className="text-sm font-bold mb-3">
                          Add or remove rooms as needed
                          {form.propertyType && <span className="font-black"> · {form.propertyType}</span>}
                        </p>
                        <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                          {availableRooms.map(room => <div key={room} className="flex items-center justify-between px-4 py-3 rounded-xl border bg-surface">
                              <span className="text-sm font-bold">{room}</span>
                              <div className="flex items-center gap-3">
                                <button onClick={() => adjustRoom(room, -1)} className="w-7 h-7 rounded-full bg-surface flex items-center justify-center text-base font-black border bg-surface transition">
                                  −
                                </button>
                                <span className="text-sm font-black w-4 text-center">{rooms[room] || 0}</span>
                                <button onClick={() => adjustRoom(room, +1)} className="w-7 h-7 rounded-full bg-surface flex items-center justify-center text-base font-black border bg-surface transition">
                                  +
                                </button>
                              </div>
                            </div>)}
                        </div>
                      </motion.div>}

                    
                    {step === 7 && <motion.div key="s7" initial={{
                opacity: 0,
                x: 20
              }} animate={{
                opacity: 1,
                x: 0
              }} exit={{
                opacity: 0,
                x: -20
              }} transition={{
                duration: 0.2
              }}>
                        <p className="text-sm font-bold mb-3">When do you want to start?</p>
                        <div className="grid grid-cols-2 gap-2">
                          {TIMELINES.map(t => <button key={t} onClick={() => set('timeline', t)} className={`px-3 py-3 rounded-lg text-xs font-bold border text-left transition-all flex items-center justify-between group ${form.timeline === t ? 'bg-brand-soft border-brand text-brand font-black shadow-sm' : 'bg-surface text-ink border-line hover:bg-surface-soft'}`}>
                              <span>{t}</span>
                              <span className={`w-4 h-4 rounded-full border flex items-center justify-center ml-2 shrink-0 transition-all ${form.timeline === t ? 'border-brand bg-brand' : 'border-line group-hover:border-brand'}`}>
                                {form.timeline === t && <span className="w-1.5 h-1.5 rounded-full bg-surface" />}
                              </span>
                            </button>)}
                        </div>
                        {checkingAuth && <p className="text-xs font-bold flex items-center gap-1.5 mt-4">
                            <Loader2 size={12} className="animate-spin" /> Checking your account...
                          </p>}
                      </motion.div>}

                    
                    {step === 8 && <motion.div key="s8" initial={{
                opacity: 0,
                x: 20
              }} animate={{
                opacity: 1,
                x: 0
              }} exit={{
                opacity: 0,
                x: -20
              }} transition={{
                duration: 0.2
              }}>
                        <p className="text-base font-black mb-1">
                          {authMode === 'register' ? 'Create your account' : 'Welcome back'}
                        </p>
                        <p className="text-sm font-medium mb-4">
                          {authMode === 'register' ? "One last step — we'll use this to send your quote" : 'Sign in to send your quote request'}
                        </p>

                        <div className="flex gap-2 mb-4 p-1 rounded-full w-fit border">
                          <button type="button" onClick={() => {
                    setAuthMode('register');
                    setAccountFormError('');
                    dispatch(clearError());
                  }} className={`px-4 py-1.5 rounded-full text-xs font-black transition-all ${authMode === 'register' ? 'bg-surface  shadow-sm' : ''}`}>
                            Register
                          </button>
                          <button type="button" onClick={() => {
                    setAuthMode('login');
                    setAccountFormError('');
                    dispatch(clearError());
                  }} className={`px-4 py-1.5 rounded-full text-xs font-black transition-all ${authMode === 'login' ? 'bg-surface  shadow-sm' : ''}`}>
                            Sign In
                          </button>
                        </div>

                        {(accountFormError || authError) && <div className="border font-bold py-2 px-3 rounded-md text-xs mb-3">
                            ⚠️ {accountFormError || authError}
                          </div>}

                        <form onSubmit={handleAccountSubmit} className="space-y-3">
                          {authMode === 'register' && <>
                              <div className="grid grid-cols-2 gap-2.5 mb-1">
                                {ROLES.map(r => <button key={r.value} type="button" onClick={() => setAccount('role', r.value)} className={`flex flex-col gap-0.5 p-2.5 border rounded-lg text-left transition-all ${accountForm.role === r.value ? 'bg-brand-soft border-brand text-brand font-black' : 'bg-surface text-ink border-line hover:bg-surface-soft'}`}>
                                    <span className="text-xs font-bold">{r.label}</span>
                                    <span className={`text-[10px] font-medium ${accountForm.role === r.value ? '' : ''}`}>{r.desc}</span>
                                  </button>)}
                              </div>
                              <input type="text" placeholder="Full Name *" value={accountForm.name} onChange={e => setAccount('name', e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm font-bold outline-none focus: transition" />
                            </>}

                          <input type="email" placeholder="Email Address *" value={accountForm.email} onChange={e => setAccount('email', e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm font-bold outline-none focus: transition" />

                          {authMode === 'register' && <div className="flex items-center border rounded-lg overflow-hidden focus-within: transition">
                              <div className="flex items-center gap-1.5 px-3 py-3 bg-surface border-r text-sm font-bold shrink-0">
                                <span className="text-base leading-none">🇮🇳</span><span>+91</span>
                              </div>
                              <input type="tel" placeholder="Phone Number" value={accountForm.phone} onChange={e => setAccount('phone', e.target.value)} className="flex-1 px-3 py-3 text-sm font-bold outline-none bg-transparent" />
                            </div>}

                          <div className="relative">
                            <input type={showPass ? 'text' : 'password'} placeholder="Password *" value={accountForm.password} onChange={e => setAccount('password', e.target.value)} className="w-full border rounded-lg pl-4 pr-11 py-3 text-sm font-bold outline-none focus: transition" />
                            <button type="button" onClick={() => setShowPass(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2">
                              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                            </button>
                          </div>

                          {authMode === 'register' && <input type="password" placeholder="Confirm Password *" value={accountForm.confirmPassword} onChange={e => setAccount('confirmPassword', e.target.value)} className={`w-full border rounded-lg px-4 py-3 text-sm font-bold outline-none focus: transition    ${accountForm.confirmPassword && accountForm.password !== accountForm.confirmPassword ? '' : ''}`} />}

                          <button type="submit" disabled={authLoading} className="w-full flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-black bg-surface border border-transparent shadow-md transition-all disabled:opacity-50">
                            {authLoading ? <><Loader2 size={15} className="animate-spin" /> {authMode === 'register' ? 'Creating account...' : 'Signing in...'}</> : <>{authMode === 'register' ? <UserPlus size={15} /> : <LogIn size={15} />} {authMode === 'register' ? 'Create Account & Get Quote' : 'Sign In & Get Quote'}</>}
                          </button>
                        </form>

                        {error && <p className="font-bold text-xs mt-3 text-center">{error}</p>}
                      </motion.div>}

                  </AnimatePresence>
                </div>

                
                <div className="px-8 pb-7 flex items-center justify-between gap-3 border-t pt-4">
                  {step > 1 && step !== 8 ? <button onClick={() => setStep(s => s - 1)} className="flex items-center gap-1.5 px-5 py-2.5 border bg-surface rounded-full text-xs font-black uppercase tracking-widest bg-surface transition-all">
                      <ArrowLeft size={13} /> Back
                    </button> : step === 8 ? <button onClick={() => setStep(7)} className="flex items-center gap-1.5 px-5 py-2.5 border bg-surface rounded-full text-xs font-black uppercase tracking-widest bg-surface transition-all">
                      <ArrowLeft size={13} /> Back
                    </button> : <div />}

                  {step < 7 ? <button onClick={() => setStep(s => s + 1)} disabled={!canNext()} className="flex items-center gap-1.5 px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest bg-surface border border-transparent shadow-md transition-all disabled:opacity-30 disabled:cursor-not-allowed">
                      Next <ArrowRight size={13} />
                    </button> : step === 7 ? <button onClick={handleAfterTimeline} disabled={!canNext() || loading || checkingAuth} className="flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest bg-surface border border-transparent shadow-md transition-all disabled:opacity-30 disabled:cursor-not-allowed">
                      {loading ? <><Loader2 size={14} className="animate-spin" /> Submitting...</> : <>{user ? 'Submit' : 'Continue'} <ArrowRight size={13} /></>}
                    </button> : <div />}
                </div>
              </>}
          </motion.div>
        </motion.div>}
    </AnimatePresence>;
}

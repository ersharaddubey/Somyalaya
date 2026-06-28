import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, CreditCard, Star, X, ArrowRight, Calendar, Receipt, Loader2 } from 'lucide-react';
import { fetchUnsplashImages } from '../../../services/unsplashService';
import LeadGeneration from '../.././../components/common/LeadGeneration';
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const CATEGORY_CONFIG = {
  'modular-kitchen': {
    title: 'Kitchen Design',
    query: 'modern modular kitchen interior',
    apiCategory: 'Kitchen'
  },
  'master-bedroom': {
    title: 'Primary Suite',
    query: 'luxury master bedroom interior design',
    apiCategory: 'Bedroom'
  },
  'living-room': {
    title: 'Living Area',
    query: 'modern living room interior design',
    apiCategory: 'Living Room'
  },
  'bathroom': {
    title: 'Bath & Wellness',
    query: 'luxury bathroom interior design',
    apiCategory: 'Bathroom'
  },
  'dining-room': {
    title: 'Dining',
    query: 'elegant dining room interior',
    apiCategory: 'Dining'
  },
  'guest-bedroom': {
    title: 'Guest Suite',
    query: 'guest bedroom interior design',
    apiCategory: 'Bedroom'
  },
  'kids-bedroom': {
    title: 'Youth Spaces',
    query: 'kids bedroom interior design',
    apiCategory: 'Kids Bedroom'
  },
  'wardrobe': {
    title: 'Wardrobe Systems',
    query: 'luxury wardrobe closet interior design',
    apiCategory: 'Wardrobe'
  },
  'crockery-units': {
    title: 'Display & Serving',
    query: 'crockery unit display cabinet interior',
    apiCategory: 'Crockery Units'
  },
  'home-bar': {
    title: 'Bar & Lounge',
    query: 'home bar lounge interior design',
    apiCategory: 'Home Bar'
  },
  'kitchen-sinks': {
    title: 'Sink & Fixture',
    query: 'kitchen sink fixture interior design',
    apiCategory: 'Kitchen Sinks'
  },
  'space-saving': {
    title: 'Space Optimisation',
    query: 'space saving furniture interior design',
    apiCategory: 'Space Saving'
  },
  'home-office': {
    title: 'Focus Studio',
    query: 'home office interior design',
    apiCategory: 'Office'
  },
  'foyer': {
    title: 'Entry Portal',
    query: 'foyer entrance interior design luxury',
    apiCategory: 'Foyer'
  },
  'wall-decor': {
    title: 'Wall Architecture',
    query: 'wall decor interior design luxury',
    apiCategory: 'Wall Decor'
  },
  'wall-paint': {
    title: 'Colour & Paint',
    query: 'wall paint color interior design',
    apiCategory: 'Wall Paint'
  },
  'wallpaper': {
    title: 'Surface Coverings',
    query: 'wallpaper interior design luxury',
    apiCategory: 'Wallpaper'
  },
  'flooring': {
    title: 'Flooring',
    query: 'luxury flooring interior design',
    apiCategory: 'Flooring'
  },
  'tiles': {
    title: 'Tile & Stone',
    query: 'tiles stone interior design luxury',
    apiCategory: 'Tiles'
  },
  'false-ceiling': {
    title: 'Ceiling Volume',
    query: 'false ceiling interior design modern',
    apiCategory: 'False Ceiling'
  },
  'tv-unit': {
    title: 'Media Console',
    query: 'tv unit media console interior design',
    apiCategory: 'TV Unit'
  },
  'pooja-room': {
    title: 'Meditation Nook',
    query: 'pooja room mandir interior design',
    apiCategory: 'Pooja Room'
  },
  'study-room': {
    title: 'Study & Library',
    query: 'study room library interior design',
    apiCategory: 'Study Room'
  },
  'window': {
    title: 'Light & Glass',
    query: 'window design interior architecture',
    apiCategory: 'Window'
  },
  'door': {
    title: 'Doors & Passage',
    query: 'door design interior architecture',
    apiCategory: 'Door'
  },
  'staircase': {
    title: 'Ascent Stair',
    query: 'staircase interior design luxury',
    apiCategory: 'Staircase'
  },
  'balcony': {
    title: 'Terrace Living',
    query: 'balcony terrace interior design',
    apiCategory: 'Balcony'
  },
  'livspace-homes': {
    title: 'Signature Projects',
    query: 'luxury interior design complete home',
    apiCategory: 'Signature Projects'
  }
};
const CITIES = ['Ahmedabad', 'Bengaluru', 'Chennai', 'Delhi', 'Hyderabad', 'Kolkata', 'Lucknow', 'Mumbai', 'Prayagraj', 'Pune'];
const Shimmer = ({
  className
}) => <div className={`bg-white/10 animate-pulse rounded-2xl ${className}`} />;
const Backdrop = ({
  onClick,
  children,
  zClass = 'z-50'
}) => <motion.div initial={{
  opacity: 0
}} animate={{
  opacity: 1
}} exit={{
  opacity: 0
}} onClick={onClick} className={`fixed inset-0 ${zClass} flex items-center justify-center p-4 bg-black/60 backdrop-blur-xl`}>
    {children}
  </motion.div>;
export default function GalleryWithDetails() {
  const {
    slug
  } = useParams();
  const config = CATEGORY_CONFIG[slug] || {
    title: 'Interior Designs',
    query: 'luxury interior architecture',
    apiCategory: null
  };
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDesign, setSelectedDesign] = useState(null);
  const [showConsultModal, setShowConsultModal] = useState(false);
  const [consultForm, setConsultForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    whatsapp: true
  });
  const [consultSubmitted, setConsultSubmitted] = useState(false);
  const [consultLoading, setConsultLoading] = useState(false);
  const [consultError, setConsultError] = useState('');
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const handleConsultClose = () => {
    setShowConsultModal(false);
    setConsultSubmitted(false);
    setConsultError('');
    setConsultForm({
      name: '',
      email: '',
      phone: '',
      city: '',
      whatsapp: true
    });
  };
  const handleConsultSubmit = async () => {
    if (!consultForm.name.trim() || !consultForm.phone.trim()) return;
    setConsultLoading(true);
    setConsultError('');
    try {
      const res = await fetch(`${API_BASE}/api/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: consultForm.name.trim(),
          email: consultForm.email.trim(),
          phone: consultForm.phone.trim(),
          city: consultForm.city,
          whatsapp: consultForm.whatsapp,
          source: `Gallery — ${config.title}`,
          type: 'consultation'
        })
      });
      if (!res.ok) throw new Error('Server error');
      setConsultSubmitted(true);
    } catch {
      setConsultError('Something went wrong. Please try again.');
    } finally {
      setConsultLoading(false);
    }
  };
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/blueprints`);
        const allBlueprints = await res.json();
        const filtered = config.apiCategory ? allBlueprints.filter(b => b.category?.toLowerCase() === config.apiCategory.toLowerCase()) : allBlueprints;
        const adminItems = filtered.map(b => ({
          id: b._id,
          image: b.image ? `${API_BASE}${b.image}` : null,
          title: b.title || 'Untitled',
          description: b.description || 'Premium interior design solution.',
          subCategory: b.category || 'Interior Design',
          price: b.price,
          style: b.style || '',
          isAdminData: true
        }));
        const remaining = Math.max(0, 9 - adminItems.length);
        let unsplashItems = [];
        if (remaining > 0) {
          const unsplashData = await fetchUnsplashImages(config.query, remaining + 2);
          unsplashItems = unsplashData.slice(0, remaining).map(item => ({
            ...item,
            isAdminData: false
          }));
        }
        setImages([...adminItems, ...unsplashItems]);
      } catch (err) {
        console.error('Blueprint fetch error:', err);
        const unsplashData = await fetchUnsplashImages(config.query, 12);
        setImages(unsplashData.map(i => ({
          ...i,
          isAdminData: false
        })));
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [slug]);
  return <>
      <div className="min-h-screen text-white mt-5">

        
        <header className="px-6 md:px-20 pt-20 pb-10 border-b border-border-glass-subtle sticky top-0 z-50 bg-glass-sidebar backdrop-blur-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/60 mb-2">
                Inspiration / {config.title}
              </p>
              <h1 className="text-4xl md:text-6xl font-light uppercase leading-[0.9] text-white">
                {config.title.split(' ')[0]}{' '}
                <span className="italic text-white/80">{config.title.split(' ').slice(1).join(' ')}</span>
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setShowConsultModal(true)} className="flex items-center gap-2 px-6 py-3 bg-glass-slider text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded-full border border-border-glass-light hover:bg-white/20 transition-all backdrop-blur-md">
                <Calendar size={12} /> Book Consultation
              </button>
              <button onClick={() => setShowQuoteModal(true)} className="flex items-center gap-2 px-6 py-3 bg-glass-sidebar text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded-full border border-border-glass-subtle hover:bg-white/15 transition-all backdrop-blur-md">
                <Receipt size={12} /> Get Quote
              </button>
            </div>
          </div>
        </header>

        
        <div className="grid grid-cols-[repeat(auto-fill,minmax(380px,1fr))] gap-6 px-16 py-10 pb-20 max-md:grid-cols-1 max-md:px-6 max-md:gap-4">
          {loading ? Array.from({
          length: 8
        }).map((_, i) => <div key={i} className="bg-glass-sidebar rounded-3xl border border-border-glass-subtle overflow-hidden backdrop-blur-md">
                  <Shimmer className="h-[280px] w-full" />
                  <div className="p-7 flex flex-col gap-2.5">
                    <Shimmer className="h-3 w-2/5" />
                    <Shimmer className="h-[18px] w-3/4" />
                    <Shimmer className="h-3 w-[90%]" />
                    <Shimmer className="h-3 w-3/5" />
                  </div>
                </div>) : images.map((item, idx) => <div key={item.id || idx} onClick={() => setSelectedDesign(item)} className="bg-glass-sidebar rounded-3xl overflow-hidden border border-border-glass-subtle cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-glass-depth group backdrop-blur-md">
                  <div className="relative overflow-hidden h-[280px] bg-black/20">
                    {item.image ? <img src={item.image} alt={item.title} className="w-full h-full object-cover block transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105" /> : <div className="w-full h-full flex items-center justify-center text-white/40 text-sm font-light">No Image</div>}
                    <span className="absolute top-4 left-4 bg-glass-sidebar backdrop-blur-md rounded-full px-3 py-1.5 text-[9px] font-bold tracking-[0.15em] uppercase text-white border border-border-glass-light">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {item.isAdminData && <span className="absolute top-4 right-4 bg-glass-slider text-white rounded-full px-2.5 py-1 text-[8px] font-bold tracking-[0.15em] uppercase border border-border-glass-light">Featured</span>}
                  </div>
                  <div className="px-7 pt-6 pb-7">
                    <p className="text-[9px] font-bold tracking-[0.25em] uppercase text-white/60 mb-2">{item.subCategory || 'Interior Design'}</p>
                    <h3 className="text-[26px] font-light text-white leading-[1.15] uppercase mb-3">{item.title}</h3>
                    <p className="text-xs text-white/50 font-light leading-[1.7] mb-5 line-clamp-2">{item.description}</p>
                    <div className="flex items-center justify-between pt-4 border-t border-border-glass-subtle">
                      <div className="text-lg font-bold text-white">
                        {item.price ? `₹${Number(item.price).toLocaleString('en-IN')}` : '₹2.5L'}
                        <span className="text-[11px] font-normal text-white/50 ml-1">onwards</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.15em] uppercase text-white/70 transition-colors group-hover:text-white">
                        View Details <ArrowRight size={13} />
                      </div>
                    </div>
                  </div>
                </div>)}
        </div>

        
        {!loading && images.length > 4 && <div className="px-6 md:px-20 py-16 border-t border-border-glass-subtle">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/60 mb-2">
                  Explore More
                </p>
                <h2 className="text-3xl md:text-5xl font-light uppercase leading-[0.9] text-white">
                  Similar <span className="italic text-white/80">Designs</span>
                </h2>
              </div>
              <button onClick={() => window.scrollTo({
            top: 0,
            behavior: 'smooth'
          })} className="hidden md:flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/70 hover:text-white transition-colors">
                View All <ArrowRight size={12} />
              </button>
            </div>

            <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory">
              {images.slice(0, 6).map((item, idx) => <div key={`similar-${item.id || idx}`} onClick={() => setSelectedDesign(item)} className="flex-shrink-0 w-[320px] md:w-[380px] bg-glass-sidebar rounded-3xl overflow-hidden border border-border-glass-subtle cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-glass-depth group snap-start backdrop-blur-md">
                  <div className="relative overflow-hidden h-[240px] bg-black/20">
                    {item.image ? <img src={item.image} alt={item.title} className="w-full h-full object-cover block transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105" /> : <div className="w-full h-full flex items-center justify-center text-white/40 text-sm font-light">No Image</div>}
                    <span className="absolute top-4 left-4 bg-glass-sidebar backdrop-blur-md rounded-full px-3 py-1.5 text-[9px] font-bold tracking-[0.15em] uppercase text-white border border-border-glass-light">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="p-6">
                    <p className="text-[9px] font-bold tracking-[0.25em] uppercase text-white/60 mb-2">
                      {item.subCategory || 'Interior Design'}
                    </p>
                    <h3 className="text-xl font-light text-white leading-[1.2] uppercase mb-3 line-clamp-1">
                      {item.title}
                    </h3>
                    <div className="flex items-center justify-between pt-3 border-t border-border-glass-subtle">
                      <div className="text-base font-bold text-white">
                        {item.price ? `₹${Number(item.price).toLocaleString('en-IN')}` : '₹2.5L'}
                        <span className="text-[10px] font-normal text-white/50 ml-1">onwards</span>
                      </div>
                      <div className="flex items-center gap-1 text-[9px] font-bold tracking-[0.15em] uppercase text-white/70 transition-colors group-hover:text-white">
                        View <ArrowRight size={11} />
                      </div>
                    </div>
                  </div>
                </div>)}
            </div>
          </div>}

        
        <AnimatePresence>
          {selectedDesign && <Backdrop onClick={() => setSelectedDesign(null)} zClass="z-[60]">
              <motion.div initial={{
            scale: 0.92,
            opacity: 0,
            y: 24
          }} animate={{
            scale: 1,
            opacity: 1,
            y: 0
          }} exit={{
            scale: 0.92,
            opacity: 0,
            y: 24
          }} transition={{
            type: 'spring',
            damping: 22,
            stiffness: 300
          }} className="max-w-6xl w-full rounded-3xl relative flex flex-col md:flex-row overflow-hidden max-h-[85vh] border border-border-glass-light shadow-glass-depth bg-glass-leads backdrop-blur-2xl" onClick={e => e.stopPropagation()}>
                <button onClick={() => setSelectedDesign(null)} className="absolute top-4 right-4 z-10 p-2 bg-glass-sidebar hover:bg-white/15 rounded-full transition-all border border-border-glass-subtle">
                  <X size={20} className="text-white" />
                </button>

                
                <div className="w-full md:w-1/2 h-[300px] md:h-auto bg-black/20 relative flex-shrink-0">
                  {selectedDesign.image ? <img src={selectedDesign.image} alt="Selected" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-white/40 text-sm">No Image</div>}
                </div>

                
                <div className="w-full md:w-1/2 p-8 md:p-12 overflow-y-auto flex flex-col justify-center">
                  <p className="text-[9px] font-bold tracking-[0.25em] uppercase text-white/60 mb-2">
                    {selectedDesign.subCategory || 'Interior Design'}
                  </p>
                  <h2 className="text-3xl md:text-4xl uppercase font-light text-white leading-tight mb-6">
                    {selectedDesign.title}
                  </h2>
                  <p className="text-sm text-white/60 leading-relaxed mb-6">
                    {selectedDesign.description}
                  </p>

                  
                  <div className="grid grid-cols-2 gap-3 mb-8">
                    {[{
                  icon: CheckCircle,
                  label: 'Customisable'
                }, {
                  icon: CreditCard,
                  label: 'Easy EMIs'
                }, {
                  icon: CheckCircle,
                  label: 'On-Time Delivery'
                }, {
                  icon: Star,
                  label: '4.8 Rating'
                }].map((feat, i) => <div key={i} className="flex items-center gap-2 p-3 border border-border-glass-subtle rounded-xl text-[10px] font-bold uppercase text-white bg-glass-sidebar">
                        <feat.icon size={16} className="text-white/80" /> {feat.label}
                      </div>)}
                  </div>

                  
                  <div className="space-y-4 text-sm mb-8 border-t border-border-glass-subtle pt-6">
                    <div className="flex justify-between">
                      <span className="text-white/50">Style</span>
                      <span className="font-bold text-white">{selectedDesign.style || 'Modern Luxury'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Category</span>
                      <span className="font-bold text-white capitalize">{selectedDesign.subCategory}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Price</span>
                      <span className="text-white font-bold text-lg">
                        {selectedDesign.price ? `₹${Number(selectedDesign.price).toLocaleString('en-IN')}` : '₹2.5L - 3L'}
                      </span>
                    </div>
                  </div>

                  <button onClick={() => {
                setSelectedDesign(null);
                setShowQuoteModal(true);
              }} className="w-full py-4 bg-glass-slider text-white uppercase font-bold tracking-[0.2em] rounded-full border border-border-glass-light hover:bg-white/20 transition-all backdrop-blur-md">
                    Get Free Quote
                  </button>
                </div>
              </motion.div>
            </Backdrop>}
        </AnimatePresence>

        
        <AnimatePresence>
          {showConsultModal && <Backdrop onClick={handleConsultClose} zClass="z-[70]">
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
            damping: 22,
            stiffness: 300
          }} className="max-w-md w-full rounded-2xl relative overflow-hidden border border-border-glass-light shadow-glass-depth bg-glass-leads backdrop-blur-2xl" onClick={e => e.stopPropagation()}>
                <button onClick={handleConsultClose} className="absolute top-4 right-4 z-10 p-1.5 bg-glass-sidebar hover:bg-white/15 rounded-full transition-all border border-border-glass-subtle">
                  <X size={20} className="text-white/60" />
                </button>

                {consultSubmitted ? <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
                    <motion.div initial={{
                scale: 0
              }} animate={{
                scale: 1
              }} transition={{
                type: 'spring',
                damping: 14,
                stiffness: 260
              }}>
                      <CheckCircle size={56} className="text-white mb-4" />
                    </motion.div>
                    <h3 className="text-3xl font-semibold mb-2 text-white">Thank You!</h3>
                    <p className="text-white/60 text-sm leading-relaxed">Our designer will call you within 24 hours.</p>
                    <button onClick={handleConsultClose} className="mt-8 px-8 py-3 bg-glass-slider text-white text-[11px] font-bold uppercase tracking-[0.2em] rounded-full border border-border-glass-light hover:bg-white/20 transition-all backdrop-blur-md">
                      Close
                    </button>
                  </div> : <div className="p-8">
                    <h2 className="text-2xl font-bold text-white mb-1">Talk to a designer</h2>
                    <p className="text-sm text-white/60 mb-7">Free consultation · No commitment</p>

                    <div className="space-y-4">
                      <input type="text" placeholder="Name *" value={consultForm.name} onChange={e => setConsultForm(p => ({
                  ...p,
                  name: e.target.value
                }))} className="w-full border border-border-glass-subtle rounded-lg px-4 py-3 text-sm outline-none focus:border-border-glass-light transition bg-glass-sidebar text-white placeholder:text-white/40 backdrop-blur-md" />
                      <input type="email" placeholder="Email" value={consultForm.email} onChange={e => setConsultForm(p => ({
                  ...p,
                  email: e.target.value
                }))} className="w-full border border-border-glass-subtle rounded-lg px-4 py-3 text-sm outline-none focus:border-border-glass-light transition bg-glass-sidebar text-white placeholder:text-white/40 backdrop-blur-md" />
                      <div className="flex items-center border border-border-glass-subtle rounded-lg overflow-hidden focus-within:border-border-glass-light transition bg-glass-sidebar backdrop-blur-md">
                        <div className="flex items-center gap-1.5 px-3 py-3 border-r border-border-glass-subtle text-sm text-white/50 shrink-0 select-none">
                          <span className="text-base leading-none">🇮🇳</span>
                          <span>+91</span>
                        </div>
                        <input type="tel" placeholder="Phone Number *" value={consultForm.phone} onChange={e => setConsultForm(p => ({
                    ...p,
                    phone: e.target.value
                  }))} className="flex-1 px-3 py-3 text-sm outline-none bg-transparent text-white placeholder:text-white/40" />
                      </div>
                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input type="checkbox" checked={consultForm.whatsapp} onChange={e => setConsultForm(p => ({
                    ...p,
                    whatsapp: e.target.checked
                  }))} className="w-4 h-4 accent-creamypeach-dark cursor-pointer" />
                        <span className="text-sm text-white/60">Send me updates on WhatsApp</span>
                      </label>
                      <select value={consultForm.city} onChange={e => setConsultForm(p => ({
                  ...p,
                  city: e.target.value
                }))} className="w-full border border-border-glass-subtle rounded-lg px-4 py-3 text-sm outline-none focus:border-border-glass-light transition bg-glass-sidebar text-white/70 backdrop-blur-md">
                        <option value="">Select City</option>
                        {CITIES.map(city => <option key={city} value={city} className="bg-[#2A3E4A] text-white">{city}</option>)}
                      </select>

                      {consultError && <p className="text-red-400 text-xs text-center">{consultError}</p>}

                      <button onClick={handleConsultSubmit} disabled={!consultForm.name.trim() || !consultForm.phone.trim() || consultLoading} className="w-full py-4 bg-glass-slider text-white font-bold uppercase tracking-[0.15em] rounded-lg border border-border-glass-light hover:bg-white/20 transition-all text-sm mt-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 backdrop-blur-md">
                        {consultLoading ? <><Loader2 size={16} className="animate-spin" /> Submitting...</> : 'Book Consultation'}
                      </button>
                    </div>

                    <p className="text-[11px] text-white/50 text-center mt-5 leading-relaxed">
                      By submitting, you agree to our{' '}
                      <span className="text-white/80 cursor-pointer hover:underline">privacy policy</span>{' '}&amp;{' '}
                      <span className="text-white/80 cursor-pointer hover:underline">terms and conditions</span>
                    </p>
                  </div>}
              </motion.div>
            </Backdrop>}
        </AnimatePresence>

      </div>

      
      <LeadGeneration isOpen={showQuoteModal} onClose={() => setShowQuoteModal(false)} source={`Quote — ${config.title}`} />
    </>;
}

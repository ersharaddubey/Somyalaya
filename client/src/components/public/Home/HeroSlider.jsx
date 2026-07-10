import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const LOCAL_FALLBACK_SLIDES = [
  {
    id: '01',
    title: 'Monolithic Living',
    accent: 'Travertine & Oak',
    desc: 'A study in raw textures and architectural volumes, blending natural stone with soft timber tones.',
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2000&auto=format&fit=crop',
    slug: 'living-room'
  },
  {
    id: '02',
    title: 'Culinary Theatres',
    accent: 'Precision Steel',
    desc: 'Where hidden ergonomics meet industrial sleekness. Engineered for high-end gastronomic workflows.',
    image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=2000&auto=format&fit=crop',
    slug: 'modular-kitchen'
  },
  {
    id: '03',
    title: 'Somatic Suites',
    accent: 'Muted Luxury',
    desc: 'Restorative chambers mapped with soft circadian illumination grids and acoustic isolation filters.',
    image: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?q=80&w=2000&auto=format&fit=crop',
    slug: 'master-bedroom'
  }
];

const INTENT_MAPPING = {
  kitchen: { title: 'Culinary Theater', accent: 'Industrial Steel', desc: 'Sleek professional-grade surfaces tailored for modern culinary craftsmanship.' },
  bedroom: { title: 'Somatic Suite', accent: 'Muted Velvet', desc: 'Restorative spaces engineered with acoustic damping and ambient lighting.' },
  living: { title: 'Monolithic Lounge', accent: 'Raw Travertine', desc: 'Bold architectural volumes merging organic textures with refined geometry.' },
  bathroom: { title: 'Aqueous Sanctuary', accent: 'Honed Marble', desc: 'A minimalist oasis centered around sensory rejuvenation and pure form.' },
  default: { title: 'Spatial Geometry', accent: 'Minimalist Form', desc: 'A curated exploration of volume, light, and premium interior textures.' }
};

const HeroSlider = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [heroSlides, setHeroSlides] = useState(LOCAL_FALLBACK_SLIDES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInteriorImages = async () => {
      try {
        const params = new URLSearchParams({ query: 'luxury interior design architecture', perPage: '3' });
        const res = await fetch(`${BASE_URL}/api/unsplash/search?${params}`);
        if (!res.ok) throw new Error(`Backend returned ${res.status}`);
        const data = await res.json();
        
        if (!data.success || !Array.isArray(data.results) || data.results.length === 0) {
          throw new Error('No results from backend proxy');
        }

        const dynamicSlides = data.results.map((item, idx) => {
          const descriptionText = (item.description || item.alt_description || '').toLowerCase();
          let type = 'default';
          if (descriptionText.includes('kitchen') || descriptionText.includes('cook')) type = 'kitchen';
          else if (descriptionText.includes('bedroom') || descriptionText.includes('bed')) type = 'bedroom';
          else if (descriptionText.includes('living') || descriptionText.includes('sofa') || descriptionText.includes('lounge')) type = 'living';
          else if (descriptionText.includes('bathroom') || descriptionText.includes('bath')) type = 'bathroom';

          const content = INTENT_MAPPING[type];
          return {
            id: `0${idx + 1}`,
            title: content.title,
            accent: item.story?.title || content.accent,
            desc: item.alt_description ? `${item.alt_description.charAt(0).toUpperCase() + item.alt_description.slice(1)}.` : content.desc,
            image: item.urls?.regular || item.urls?.raw || item.image || '',
            slug: type === 'default' ? 'minimalist-lounge' : `${type}-design`
          };
        }).filter(slide => slide.image);

        if (dynamicSlides.length > 0) setHeroSlides(dynamicSlides);
        else throw new Error('No usable slides after mapping');
      } catch (error) {
        console.warn("Unsplash backend proxy failed, switching to fallback.", error);
        setHeroSlides([...LOCAL_FALLBACK_SLIDES].sort(() => 0.5 - Math.random()));
      } finally {
        setLoading(false);
      }
    };
    fetchInteriorImages();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <section className="relative w-full h-screen bg-[#09090b] overflow-hidden flex flex-col md:flex-row font-sans">
      
      {/* LEFT SIDE: Dynamic Kinetic Canvas (Image Section) */}
      <div className="relative w-full md:w-[55%] h-[50vh] md:h-full overflow-hidden border-b md:border-b-0 md:border-r border-white/5">
        {heroSlides.map((slide, idx) => (
          <div 
            key={slide.id} 
            className={`absolute inset-0 transition-all duration-[2000ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${
              idx === activeSlide ? 'opacity-80 scale-100 z-10' : 'opacity-0 scale-110 z-0 pointer-events-none'
            }`}
          >
            {/* Minimal Cyberpunk-ish Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40 z-10" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/60 hidden md:block z-10" />
            <img 
              src={slide.image} 
              alt={slide.title} 
              className="w-full h-full object-cover mix-blend-luminosity contrast-[1.1] saturate-[0.5]" 
            />
          </div>
        ))} 
      </div>

      {/* RIGHT SIDE: Interactive Information Deck */}
      <div className="relative w-full md:w-[45%] h-[50vh] md:h-full flex flex-col justify-between p-6 md:p-12 lg:p-16 z-20 bg-gradient-to-b from-[#0e0e11] to-[#050507] text-white">
        
        {/* Center Typography & Blueprint Text */}
        <div key={activeSlide} className="my-auto py-4 animate-fade-in">
          <p className="text-amber-200/80 text-[10px] font-mono uppercase tracking-[0.4em] mb-3">
            // COMPONENT: {heroSlides[activeSlide].accent}
          </p>

          <h1 className="text-3xl md:text-5xl lg:text-6xl font-light tracking-tight uppercase leading-[1] mb-6">
            {heroSlides[activeSlide].title.split(' ')[0]}{' '}
            <span className="block font-serif italic text-neutral-400 font-normal mt-1">
              {heroSlides[activeSlide].title.split(' ').slice(1).join(' ') || ''}
            </span>
          </h1>

          <p className="text-neutral-400 text-sm md:text-base font-light leading-relaxed max-w-md border-l border-white/10 pl-4 mb-8">
            {heroSlides[activeSlide].desc}
          </p>

          <Link 
            to={`/inspiration/${heroSlides[activeSlide].slug}`} 
            className="inline-flex items-center gap-6 border border-white/20 text-white px-6 py-3.5 uppercase font-mono text-[10px] tracking-widest hover:bg-white hover:text-black hover:border-white transition-all duration-500 group"
          >
            Examine Blueprint 
            <span className="transform group-hover:translate-x-3 transition-transform duration-300">&rarr;</span>
          </Link>
        </div>

        {/* Lower Dynamic Interactive Controls */}
        <div className="border-t border-white/5 pt-6">
          <div className="grid grid-cols-3 gap-4">
            {heroSlides.map((slide, idx) => (
              <button 
                key={slide.id} 
                onClick={() => setActiveSlide(idx)} 
                className="text-left group outline-none flex flex-col focus:outline-none relative pb-2"
              >
                {/* Active Loading Progress Line */}
                <div className="h-[1px] w-full bg-white/10 relative overflow-hidden">
                  {idx === activeSlide && (
                    <div 
                      className="absolute top-0 left-0 h-full bg-amber-300 transition-all"
                      style={{
                        width: '100%',
                        transition: 'width 6000ms linear'
                      }}
                    />
                  )}
                </div>

                <span className={`font-mono text-[9px] mt-3 tracking-wider transition-colors ${
                  idx === activeSlide ? 'text-amber-300' : 'text-neutral-600'
                }`}>
                  IDX_{slide.id}
                </span>

                <span className={`text-[11px] uppercase tracking-wide truncate mt-0.5 transition-colors duration-300 ${
                  idx === activeSlide ? 'text-white font-medium' : 'text-neutral-400 group-hover:text-white'
                }`}>
                  {slide.title.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default HeroSlider;
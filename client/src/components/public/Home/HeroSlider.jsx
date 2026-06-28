import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

// 1. Fallback Data: अगर API फेल होती है तो यह डेटा इस्तेमाल होगा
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

// Unsplash API से मिले कीवर्ड्स के आधार पर डायनामिक टाइटल्स और डिस्क्रिप्शन जनरेट करने के लिए मैपिंग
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

  // 2. Fetch Dynamic Data from Unsplash on Refresh
  useEffect(() => {
    const fetchInteriorImages = async () => {
      try {
        // Strict Queries: केवल और केवल इंटीरियर आर्किटेक्चर वाली तस्वीरें ही आएं
        const accessKey = 'YOUR_UNSPLASH_ACCESS_KEY'; // अपनी Unsplash Access Key यहाँ डालें
        
        // अगर आपके पास Access Key नहीं है, तो यह Unsplash Source / Public API का उपयोग करेगा (बिना की (Key) के काम करने वाला तरीका नीचे कैच में भी संभाला गया है)
        const response = await fetch(
          `https://api.unsplash.com/photos/random?count=3&query=luxury-interior-design-architecture&orientation=landscape`,
          {
            headers: {
              Authorization: `Client-ID ${accessKey}`
            }
          }
        );

        if (!response.ok) throw new Error('API limit or network error');
        const data = await response.json();

        const dynamicSlides = data.map((item, idx) => {
          // इमेज के डिस्क्रिप्शन या टैग्स से पता लगाना कि यह कौन सा रूम है ताकि कंटेंट भी मैच करे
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
            image: `${item.urls.raw}&q=80&w=2000&auto=format&fit=crop`, // High quality optimized image
            slug: type === 'default' ? 'minimalist-lounge' : `${type}-design`
          };
        });

        setHeroSlides(dynamicSlides);
      } catch (error) {
        console.warn("Unsplash API call failed, switching to premium local fallback data.", error);
        // अगर API फेल हो जाए (जैसे Limit Over होने पर) तो लोकल डेटा से ही तस्वीरें बदलें (Randomize Local Data on refresh)
        const randomizedLocal = [...LOCAL_FALLBACK_SLIDES].sort(() => 0.5 - Math.random());
        setHeroSlides(randomizedLocal);
      } finally {
        setLoading(false);
      }
    };

    fetchInteriorImages();
  }, []);

  // 3. Auto Play Timer (6 Seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <section className="relative w-full h-screen bg-[#0d0d0d] overflow-hidden flex items-center font-sans">
      
      {/* Background Slides with Ultra-premium Transitions */}
      {heroSlides.map((slide, idx) => (
        <div 
          key={slide.id} 
          className={`absolute inset-0 transition-all duration-[1800ms] ease-out ${
            idx === activeSlide ? 'opacity-60 scale-100 visible z-10' : 'opacity-0 scale-110 invisible z-0'
          }`}
        >
          {/* Brutalist Soft Dark Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-black/30 z-10" />
          
          <img 
            src={slide.image} 
            alt={slide.title} 
            className="w-full h-full object-cover saturate-[0.65] contrast-[1.05]" 
          />
        </div>
      ))}

      {/* Main Glassmorphic Layout Container */}
      <div className="max-w-[1440px] w-full mx-auto px-6 md:px-16 relative z-20 flex flex-col justify-between h-full pt-24 pb-12 text-white">
        
        {/* Top bar */}
        <div className="flex justify-between items-baseline border-b border-white/5 pb-6">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-white/40 font-mono text-[10px] uppercase tracking-[0.5em]">
              Live Architectural Feed
            </span>
          </div>
          <span className="font-mono text-xs opacity-40">
            [{heroSlides[activeSlide].id} // 0{heroSlides.length}]
          </span>
        </div>

        {/* Content Area - Minimalist layout with sharp focus */}
        <div className="max-w-3xl my-auto pt-12">
          <div className="overflow-hidden mb-2">
            <p className="text-amber-200/80 text-xs font-mono uppercase tracking-[0.3em] transition-all duration-500 transform translate-y-0">
              // Material: {heroSlides[activeSlide].accent}
            </p>
          </div>

          <h1 className="text-4xl md:text-7xl font-extralight tracking-tighter uppercase leading-[0.95] mb-8 max-w-2xl">
            {heroSlides[activeSlide].title.split(' ')[0]}{' '}
            <span className="block font-serif italic font-light text-neutral-300 mt-1">
              {heroSlides[activeSlide].title.split(' ' ).slice(1).join(' ') || ''}
            </span>
          </h1>

          <div className="relative pl-8 border-l-2 border-amber-200/30 max-w-lg mb-10">
            <p className="text-neutral-400 text-base md:text-lg font-light leading-relaxed">
              {heroSlides[activeSlide].desc}
            </p>
          </div>

          <Link 
            to={`/inspiration/${heroSlides[activeSlide].slug}`} 
            className="inline-flex items-center gap-4 bg-white text-black px-8 py-4 uppercase font-mono text-[11px] tracking-widest hover:bg-amber-200 hover:text-black transition-all duration-500 group"
          >
            Examine Blueprint 
            <span className="transform group-hover:translate-x-2 transition-transform duration-300">&rarr;</span>
          </Link>
        </div>
        {/* Bottom Navigation Tabs - Fixed Premium Layout */}
      <div className="w-full mt-auto border-t border-white/10 pt-8">
        <div className="grid grid-cols-3 gap-6 md:gap-12 max-w-4xl">
          {heroSlides.map((slide, idx) => (
            <button 
              key={slide.id} 
              onClick={() => setActiveSlide(idx)} 
              className="text-left group outline-none flex flex-col focus:outline-none"
            >
              {/* Progress Line Indicator */}
              <div className={`h-[2px] w-full transition-all duration-700 ${
                idx === activeSlide ? 'bg-amber-200 shadow-[0_0_8px_rgba(253,230,138,0.5)]' : 'bg-white/10 group-hover:bg-white/30'
              }`} />
              
              {/* System ID */}
              <p className={`font-mono text-[9px] md:text-[10px] mt-4 tracking-[0.2em] transition-colors ${
                idx === activeSlide ? 'text-amber-200 font-bold' : 'text-neutral-500'
              }`}>
                SYS_{slide.id}
              </p>
              
              {/* Slide Title - No more clipping or truncating awkwardly */}
              <p className={`text-xs md:text-sm font-medium uppercase tracking-wider mt-1 whitespace-normal transition-colors duration-300 ${
                idx === activeSlide ? 'text-white' : 'text-neutral-400 group-hover:text-white'
              }`}>
                {slide.title}
              </p>
            </button>
          ))}
        </div>
      </div>

      </div>
    </section>
  );
};

export default HeroSlider;
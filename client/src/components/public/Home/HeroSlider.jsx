import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { optimizeImage, srcSetFor } from '../../../utils/media';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const SLIDE_DURATION = 6000;

const LOCAL_FALLBACK_SLIDES = [
  {
    id: '01',
    title: 'Monolithic Living',
    accent: 'Travertine & Oak',
    desc: 'A study in raw textures and architectural volumes, blending natural stone with soft timber tones.',
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2000&auto=format&fit=crop',
    slug: 'living-room',
  },
  {
    id: '02',
    title: 'Culinary Theatres',
    accent: 'Precision Steel',
    desc: 'Where hidden ergonomics meet industrial sleekness. Engineered for high-end gastronomic workflows.',
    image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=2000&auto=format&fit=crop',
    slug: 'modular-kitchen',
  },
  {
    id: '03',
    title: 'Somatic Suites',
    accent: 'Muted Luxury',
    desc: 'Restorative chambers mapped with soft circadian illumination grids and acoustic isolation filters.',
    image: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?q=80&w=2000&auto=format&fit=crop',
    slug: 'master-bedroom',
  },
];

const INTENT_MAPPING = {
  kitchen: {
    title: 'Culinary Theater',
    accent: 'Industrial Steel',
    desc: 'Sleek professional-grade surfaces tailored for modern culinary craftsmanship.',
  },
  bedroom: {
    title: 'Somatic Suite',
    accent: 'Muted Velvet',
    desc: 'Restorative spaces engineered with acoustic damping and ambient lighting.',
  },
  living: {
    title: 'Monolithic Lounge',
    accent: 'Raw Travertine',
    desc: 'Bold architectural volumes merging organic textures with refined geometry.',
  },
  bathroom: {
    title: 'Aqueous Sanctuary',
    accent: 'Honed Marble',
    desc: 'A minimalist oasis centered around sensory rejuvenation and pure form.',
  },
  default: {
    title: 'Spatial Geometry',
    accent: 'Minimalist Form',
    desc: 'A curated exploration of volume, light, and premium interior textures.',
  },
};

const HeroSlider = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [heroSlides, setHeroSlides] = useState(LOCAL_FALLBACK_SLIDES);
  const [loading, setLoading] = useState(true);
  const [paused, setPaused] = useState(false);
  const [progressKey, setProgressKey] = useState(0);
  const timerRef = useRef(null);

  // Fetch dynamic slides (fallback stays if API fails)
  useEffect(() => {
    const fetchInteriorImages = async () => {
      try {
        const params = new URLSearchParams({
          query: 'luxury interior design architecture',
          perPage: '3',
        });
        const res = await fetch(`${BASE_URL}/api/unsplash/search?${params}`);
        if (!res.ok) throw new Error(`Backend returned ${res.status}`);
        const data = await res.json();

        if (!data.success || !Array.isArray(data.results) || data.results.length === 0) {
          throw new Error('No results from backend proxy');
        }

        const dynamicSlides = data.results
          .map((item, idx) => {
            const descriptionText = (
              item.description || item.alt_description || ''
            ).toLowerCase();
            let type = 'default';
            if (descriptionText.includes('kitchen') || descriptionText.includes('cook'))
              type = 'kitchen';
            else if (descriptionText.includes('bedroom') || descriptionText.includes('bed'))
              type = 'bedroom';
            else if (
              descriptionText.includes('living') ||
              descriptionText.includes('sofa') ||
              descriptionText.includes('lounge')
            )
              type = 'living';
            else if (descriptionText.includes('bathroom') || descriptionText.includes('bath'))
              type = 'bathroom';

            const content = INTENT_MAPPING[type];
            return {
              id: `0${idx + 1}`,
              title: content.title,
              accent: item.story?.title || content.accent,
              desc: item.alt_description
                ? `${item.alt_description.charAt(0).toUpperCase()}${item.alt_description.slice(1)}.`
                : content.desc,
              image: optimizeImage(item.urls?.regular || item.urls?.raw || item.image || '', 1600),
              slug: type === 'default' ? 'minimalist-lounge' : `${type}-design`,
            };
          })
          .filter((slide) => slide.image);

        if (dynamicSlides.length > 0) setHeroSlides(dynamicSlides);
        else throw new Error('No usable slides after mapping');
      } catch (error) {
        console.warn('Unsplash backend proxy failed, using fallback.', error);
        setHeroSlides([...LOCAL_FALLBACK_SLIDES]);
      } finally {
        setLoading(false);
      }
    };

    fetchInteriorImages();
  }, []);

  const goTo = useCallback(
    (index) => {
      setActiveSlide(index);
      setProgressKey((k) => k + 1); // restart progress bar
    },
    []
  );

  const next = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    setProgressKey((k) => k + 1);
  }, [heroSlides.length]);

  // Autoplay with pause support
  useEffect(() => {
    if (paused || heroSlides.length === 0) return;

    timerRef.current = setInterval(next, SLIDE_DURATION);
    return () => clearInterval(timerRef.current);
  }, [paused, next, heroSlides.length, progressKey]);

  const current = heroSlides[activeSlide] || LOCAL_FALLBACK_SLIDES[0];

  return (
    <section
      className="relative w-full h-screen overflow-hidden flex flex-col md:flex-row font-sans bg-bg text-ink"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured interior design concepts"
    >
      {/* LEFT — Image stage */}
      <div className="relative w-full md:w-[55%] h-[50vh] md:h-full overflow-hidden border-b border-line md:border-b-0 md:border-r border-line-strong">
        {heroSlides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              idx === activeSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
            aria-hidden={idx !== activeSlide}
          >
            <img
              src={optimizeImage(slide.image, 1600)}
              srcSet={srcSetFor(slide.image)}
              sizes="100vw"
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              alt={slide.title}
              className={`w-full h-full object-cover ${
                idx === activeSlide ? 'sy-hero-image-enter' : ''
              } brightness-[0.92] contrast-[1.03] saturate-[1.05]`}
              loading={idx === 0 ? 'eager' : 'lazy'}
            />
            <div className="absolute inset-0 sy-image-overlay pointer-events-none" />
          </div>
        ))}

        {/* Subtle brand mark */}
        <div className="absolute bottom-5 left-5 z-20 hidden md:block">
          <span className="font-mono text-[9px] tracking-[0.35em] uppercase text-surface/80">
            Somyalaya · Spatial Studies
          </span>
        </div>
      </div>

      {/* RIGHT — Content deck */}
      <div className="relative w-full md:w-[45%] h-[50vh] md:h-full flex flex-col justify-between p-6 md:p-12 lg:p-16 z-20 bg-paper text-ink">
        <div key={activeSlide} className="my-auto py-4 animate-fade-in">
          <p className="text-[10px] font-mono uppercase tracking-[0.4em] mb-3 text-brand">
            // COMPONENT: {current.accent}
          </p>

          <h1 className="text-3xl md:text-5xl lg:text-6xl font-light tracking-tight uppercase leading-[1.05] mb-6">
            {current.title.split(' ')[0]}{' '}
            <span className="block font-serif italic font-normal mt-1 text-ink-soft">
              {current.title.split(' ').slice(1).join(' ') || ''}
            </span>
          </h1>

          <p className="text-sm md:text-base font-light leading-relaxed max-w-md border-l-2 border-brand/40 text-ink-soft pl-4 mb-8">
            {current.desc}
          </p>

          <Link
            to={`/inspiration/${current.slug}`}
            className="sy-button-primary inline-flex items-center gap-5 px-6 py-3.5 uppercase font-mono text-[10px] tracking-widest group"
          >
            Examine Blueprint
            <span className="transform group-hover:translate-x-2 transition-transform duration-300">
              →
            </span>
          </Link>
        </div>

        {/* Slide indicators + progress */}
        <div className="border-t border-line-strong pt-6">
          <div className="grid grid-cols-3 gap-4">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(idx)}
                className="text-left group outline-none flex flex-col focus:outline-none relative pb-2"
                aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                aria-current={idx === activeSlide ? 'true' : undefined}
              >
                <div className="h-[2px] w-full bg-line-strong relative overflow-hidden rounded-full">
                  {idx === activeSlide && (
                    <div
                      key={progressKey}
                      className="absolute top-0 left-0 h-full hero-slide-progress-fill"
                      style={{ animationDuration: `${SLIDE_DURATION}ms` }}
                    />
                  )}
                </div>

                <span
                  className={`font-mono text-[9px] mt-3 tracking-wider transition-colors ${
                    idx === activeSlide ? 'text-brand' : 'text-muted'
                  }`}
                >
                  IDX_{slide.id}
                </span>

                <span
                  className={`text-[11px] uppercase tracking-wide truncate mt-0.5 transition-colors duration-300 ${
                    idx === activeSlide
                      ? 'text-brand font-semibold'
                      : 'text-ink-soft group-hover:text-brand'
                  }`}
                >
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

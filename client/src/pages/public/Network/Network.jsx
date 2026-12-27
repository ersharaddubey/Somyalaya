import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Search, ArrowUpRight } from 'lucide-react';
import { fetchPublicCities, setActiveCity } from "./cityServicesSlice";
import LeadGeneration from '../../../components/common/LeadGenerationLazy';
import SEO from '../../../components/common/SEO';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

export const fetchUnsplashImages = async (query, perPage = 8) => {
  try {
    const params = new URLSearchParams({
      query: `Indian ${query} luxury interior`,
      perPage: String(perPage)
    });
    const res = await fetch(`${BASE_URL}/api/unsplash/search?${params}`);
    if (!res.ok) throw new Error(`Backend returned ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.results)) return [];
    return data.results.map(img => ({
      _id: img.id,
      title: img.alt_description ? img.alt_description.toUpperCase() : query.toUpperCase(),
      image: img.urls?.regular || img.urls?.small || '',
      look: img.tags?.[0]?.title || 'Premium Finish',
      subCategory: query,
      description: `Curated interior imagery for ${query}. Photo by ${img.user?.name || 'Unknown'}.`
    }));
  } catch (err) {
    console.warn('Unsplash fetch failed (backend proxy):', err.message);
    return [];
  }
};

export default function CityInteriorServices() {
  const dispatch = useDispatch();
  const { cities, activeCity, loading, error } = useSelector(s => s.cityServices);
  
  const [showQuoteModal, setShowQuoteModal] = React.useState(false);
  const [quoteSource, setQuoteSource] = React.useState('');
  const [searchTerm, setSearchTerm] = React.useState('');
  const [bgImages, setBgImages] = useState({});

  useEffect(() => {
    dispatch(fetchPublicCities());
  }, [dispatch]);

  useEffect(() => {
    if (cities && cities.length > 0 && !activeCity) {
      dispatch(setActiveCity(cities[0]));
    }
  }, [cities, activeCity, dispatch]);

  const openQuote = question => {
    setQuoteSource(question);
    setShowQuoteModal(true);
  };

  const formatCityText = (text) => {
    if (!text || !activeCity?.name) return text || '';
    return text
      .replace(/{CITY}/gi, activeCity.name)
      .replace(/delhi ncr/gi, activeCity.name)
      .replace(/delhi/gi, activeCity.name)
      .replace(/hyderabad/gi, activeCity.name)
      .replace(/mumbai/gi, activeCity.name);
  };

  const filteredKeywords = useMemo(() => {
    if (!activeCity?.keywords) return [];
    const searchLower = searchTerm.toLowerCase().trim();
    if (!searchLower) return activeCity.keywords;

    return activeCity.keywords.filter(k => {
      const labelMatch = k.label?.toLowerCase().includes(searchLower);
      const questionMatch = k.question?.toLowerCase().includes(searchLower);
      const displayMatch = k.displayText?.toLowerCase().includes(searchLower);
      return labelMatch || questionMatch || displayMatch;
    });
  }, [activeCity, searchTerm]);

  useEffect(() => {
    if (!filteredKeywords.length) return;

    const loadImages = async () => {
      const newImagesMap = { ...bgImages };
      let updated = false;

      for (const kw of filteredKeywords) {
        const queryText = formatCityText(kw.question || kw.label || 'Interior');
        
        if (!newImagesMap[queryText]) {
          const results = await fetchUnsplashImages(queryText, 1);
          if (results && results.length > 0 && results[0].image) {
            newImagesMap[queryText] = results[0].image;
            updated = true;
          }
        }
      }

      if (updated) {
        setBgImages(newImagesMap);
      }
    };

    loadImages();
  }, [filteredKeywords]);

  const networkSEO = (
    <SEO
      title="City-Wise Interior Design Services | Somyalaya Network"
      description="Explore Somyalaya's network of interior design and architecture services available across cities in India, from full turnkey interiors to modular kitchens and lighting design."
      url="https://www.somyalaya.com/network"
      breadcrumbs={[
        { name: 'Home', url: 'https://www.somyalaya.com/' },
        { name: 'Network', url: 'https://www.somyalaya.com/network' },
      ]}
      customSchema={{
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "City-Wise Interior Design Services",
        url: "https://www.somyalaya.com/network",
      }}
    />
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        {networkSEO}
        <div className="w-10 h-10 border-4 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !cities || cities.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        {networkSEO}
        {error ? "Failed to load data" : "No data available."}
      </div>
    );
  }

  return (
    <>
      {networkSEO}
      <div className="min-h-screen antialiased font-sans px-4 md:px-12 pt-32 md:pt-42 pb-12 bg-bg text-ink">
        <h1 className="sr-only">City-Wise Interior Design Services | Somyalaya</h1>

        <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
          
          {/* FIXED SIDEBAR: Responsive layout that turns into a horizontal bar on mobile */}
          <div className="md:col-span-1 border border-line bg-canvas rounded-2xl p-4 md:p-5 md:sticky md:top-28 z-20 w-full">
            <p className="text-[10px] font-bold uppercase tracking-widest mb-3 md:mb-4 px-2 text-left opacity-50">
              COLLECTIONS
            </p>
            
            {/* Added flex-row for mobile view and overflow-x-auto for swipe navigation */}
            <div className="flex flex-row md:flex-col gap-2.5 overflow-x-auto md:overflow-y-auto max-h-none md:max-h-[calc(100vh-16rem)] pr-1 pb-2 md:pb-0 scrollbar-none snap-x">
              {cities.map(city => {
                const isSelected = activeCity?._id === city._id;
                return (
                  <button
                    key={city._id}
                    onClick={() => dispatch(setActiveCity(city))}
                    className={`flex items-center justify-center px-5 py-2.5 md:py-3 rounded-full text-[11px] uppercase tracking-wider transition-all duration-200 border shrink-0 snap-clamp ${
                      isSelected 
                        ? 'bg-brand-soft border-brand text-brand shadow-sm' 
                        : 'bg-surface border-line text-muted hover:bg-surface-soft hover:text-ink'
                    }`}
                  >
                    <span className="text-center tracking-widest whitespace-nowrap">{city.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT CONTENT GRID */}
          <div className="md:col-span-3 flex flex-col gap-6 w-full">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b">
              <div>
                <h2 className="text-xl font-bold uppercase tracking-widest">
                  {activeCity?.name || 'ALL MATERIALS'}
                </h2>
                <p className="text-[10px] uppercase tracking-widest mt-1 opacity-60">
                  {filteredKeywords.length} Items Available
                </p>
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-auto">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  placeholder="SEARCH SERVICES..." 
                  value={searchTerm} 
                  onChange={e => setSearchTerm(e.target.value)} 
                  className="pl-9 pr-4 py-2 text-[11px] font-semibold tracking-wider uppercase bg-surface text-ink placeholder:text-muted border border-line rounded-xl focus:outline-none focus:border-brand w-full sm:w-60 transition-all" 
                />
              </div>
            </div>

            {/* Service Cards Grid */}
            {filteredKeywords.length === 0 ? (
              <div className="text-center py-20 text-xs uppercase tracking-widest border rounded-2xl">
                No services found matching "{searchTerm}"
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredKeywords.map(kw => {
                  const finalQuestion = formatCityText(kw.question);
                  const finalDisplay = formatCityText(kw.displayText);
                  const firstLetter = finalQuestion ? finalQuestion.charAt(0).toUpperCase() : 'S';
                  const coverImageSrc = bgImages[finalQuestion];

                  return (
                    <div 
                      key={kw._id || Math.random().toString()} 
                      onClick={() => openQuote(finalQuestion)} 
                      className="bg-surface border border-line text-ink rounded-2xl transition-all duration-300 cursor-pointer group flex flex-col justify-between min-h-[340px] relative overflow-hidden hover:border-brand hover:shadow-md"
                    >
                      <div className="relative w-full h-28 shrink-0">
                        <div className="absolute inset-0 w-full h-full border-b overflow-hidden">
                          {coverImageSrc ? (
                            <div className="absolute inset-0 w-full h-full">
                              <img 
                                src={coverImageSrc} 
                                alt={finalQuestion} 
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover opacity-65 group-hover:scale-105 transition-transform duration-500" 
                              />
                              <div className="absolute inset-0 sy-image-overlay" />
                            </div>
                          ) : (
                            <div className="absolute inset-0 bg-gradient-to-b from-canvas/30 to-transparent" />
                          )}
                        </div>

                        {/* Profile Logo Image Overlay Badge */}
                        <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl border shadow-md flex items-center justify-center z-10 p-2 overflow-hidden">
                          <img loading="lazy" decoding="async" 
                            src="https://www.somyalaya.com/logo.png" 
                            alt="Somyalaya Logo" 
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              const fallbackText = document.createElement('span');
                              fallbackText.className = " text-xs font-bold tracking-widest uppercase opacity-70";
                              fallbackText.innerText = firstLetter;
                              e.target.parentNode.appendChild(fallbackText);
                            }}
                          />
                        </div>
                      </div>

                      {/* Content Section */}
                      <div className="px-6 pt-9 flex-1 flex flex-col justify-start">
                        <h3 className="text-[13px] font-bold tracking-wide uppercase leading-relaxed transition-colors">
                          {finalQuestion}
                        </h3>

                        {kw.displayText && kw.displayText !== kw.question ? (
                          <p className="text-[11px] font-medium tracking-wide normal-case mt-2 line-clamp-3">
                            {finalDisplay}
                          </p>
                        ) : (
                          <p className="text-[11px] font-medium tracking-wide normal-case mt-2">
                            Premium Architecture & Spatial Spatial Concept Expert.
                          </p>
                        )}
                      </div>

                      {/* Pill Action Button Section */}
                      <div className="px-6 pb-6 pt-2 shrink-0">
                        <div className="w-full border-t mb-4" />
                        <button className="w-full sy-button-secondary flex items-center gap-2 rounded-full py-2.5 text-[10px] tracking-widest uppercase">
                          GET FREE QUOTE <ArrowUpRight size={12} className="opacity-70" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>

      <LeadGeneration isOpen={showQuoteModal} onClose={() => setShowQuoteModal(false)} source={quoteSource} />
    </>
  );
}
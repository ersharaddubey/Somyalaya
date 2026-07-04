import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Receipt, Search, MapPin, ChevronRight } from 'lucide-react';
import { fetchPublicCities, setActiveCity } from "./cityServicesSlice";
import LeadGeneration from '../../../components/common/LeadGeneration';

export default function CityInteriorServices() {
  const dispatch = useDispatch();
  const { cities, activeCity, loading, error } = useSelector((s) => s.cityServices);

  const [showQuoteModal, setShowQuoteModal] = React.useState(false);
  const [quoteSource, setQuoteSource] = React.useState('');
  const [searchTerm, setSearchTerm] = React.useState('');

  // Fetch on mount
  useEffect(() => {
    console.log('[DEBUG] Dispatching fetchPublicCities...');
    dispatch(fetchPublicCities());
  }, [dispatch]);

  const openQuote = (question) => {
    setQuoteSource(question);
    setShowQuoteModal(true);
  };

  const filteredKeywords = activeCity
    ? activeCity.keywords.filter(
        (k) =>
          k.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
          k.question.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  // ── Loading state ────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-babyblossom flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-creamypeach border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-greycarmine text-sm font-medium">Loading services...</p>
        </div>
      </div>
    );
  }

  // ── Error state ──────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-babyblossom flex items-center justify-center p-4">
        <div className="max-w-md text-center">
          <p className="text-red-400 text-sm font-medium mb-4">Failed to load cities</p>
          <p className="text-greycarmine text-xs mb-6">{error}</p>
          <button
            onClick={() => dispatch(fetchPublicCities())}
            className="px-6 py-3 bg-creamypeach text-obsidianplum rounded-xl text-sm font-semibold hover:bg-white transition-all"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Safety check — if cities is empty and there's no error
  if (!cities || cities.length === 0) {
    return (
      <div className="min-h-screen bg-babyblossom flex items-center justify-center">
        <p className="text-greycarmine">No cities available.</p>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-babyblossom text-obsidianplum antialiased">
        {/* Sticky Header */}
        <div className="bg-babyblossom/95 backdrop-blur-md border-b border-onionwhite/20 sticky top-0 z-30 pt-24 transition-all">
          <div className="max-w-7xl mx-auto px-4 py-5">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-creamypeach/10">
                  <MapPin size={20} className="text-creamypeach" />
                </div>
                <h1 className="text-xl font-black tracking-tight text-white uppercase">Services Place</h1>
              </div>
              <button
                onClick={() => openQuote(`Best Interior Designers in ${activeCity?.name || ''}`)}
                className="hidden md:flex items-center gap-2 px-6 py-3 bg-creamypeach text-obsidianplum text-[11px] font-bold uppercase tracking-widest rounded-xl hover:bg-white transition-all shadow-xs active:scale-[0.98]"
              >
                <Receipt size={13} /> Get Free Quote
              </button>
            </div>

            {/* City tabs */}
            <div className="overflow-x-auto pb-2 -mb-2 scrollbar-none">
              <div className="flex gap-2.5 w-max px-1">
                {cities.map((city) => {
                  const isSelected = activeCity?._id === city._id;
                  return (
                    <button
                      key={city._id}
                      onClick={() => dispatch(setActiveCity(city))}
                      className={`px-5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 border ${
                        isSelected
                          ? 'bg-creamypeach text-obsidianplum border-creamypeach shadow-xs'
                          : 'bg-white/5 text-greycarmine border-onionwhite/10 hover:border-creamypeach/40 hover:text-white'
                      }`}
                    >
                      {city.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center gap-5 justify-between pb-6 border-b border-onionwhite/10">
            <div className="flex items-center gap-4">
              <div className="h-10 w-1 bg-creamypeach rounded-full" />
              <div>
                <h2 className="text-xl font-bold tracking-tight text-white">
                  Interior Designers in {activeCity?.name || 'Your City'}
                </h2>
                <p className="text-sm text-greycarmine mt-0.5 font-medium">
                  {filteredKeywords.length} services available
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-greycarmine" />
                <input
                  type="text"
                  placeholder="Search services..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2.5 text-sm bg-white/5 border border-onionwhite/10 rounded-xl text-white placeholder-greycarmine/70 focus:outline-none focus:border-creamypeach/60 focus:bg-white/10 w-56 transition-all duration-200"
                />
              </div>

              <button
                onClick={() => openQuote(`Best Interior Designers in ${activeCity?.name || ''}`)}
                className="md:hidden flex items-center gap-1.5 px-4 py-2.5 bg-creamypeach text-obsidianplum text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-white transition-all"
              >
                <Receipt size={11} /> Quote
              </button>
            </div>
          </div>

          {/* Keywords Grid */}
          {filteredKeywords.length === 0 ? (
            <div className="text-center py-20 text-greycarmine text-sm font-medium bg-white/2 rounded-2xl border border-onionwhite/5">
              No services found matching "{searchTerm}"
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filteredKeywords.map((kw) => (
                <div
                  key={kw._id}
                  onClick={() => openQuote(kw.question)}
                  className="bg-white/3 border border-onionwhite/10 rounded-2xl p-5 hover:border-creamypeach/50 hover:bg-white/5 hover:shadow-lg hover:shadow-black/10 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-creamypeach mt-2 flex-shrink-0 group-hover:scale-150 transition-transform duration-300" />
                    <div className="flex-1 min-w-0">
                      <p className="text-white/90 text-[14px] font-medium leading-relaxed group-hover:text-creamypeach transition-colors duration-200 line-clamp-3">
                        {kw.question}
                      </p>
                      <p className="text-[12px] text-greycarmine mt-2 font-medium tracking-wide truncate opacity-80 group-hover:opacity-100 transition-opacity">
                        {kw.displayText}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 mt-4 pt-3 border-t border-onionwhite/5 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1 group-hover:translate-y-0">
                    <span className="text-[11px] text-creamypeach font-bold tracking-wider uppercase">Get Free Quote</span>
                    <ChevronRight size={12} className="text-creamypeach animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <LeadGeneration
        isOpen={showQuoteModal}
        onClose={() => setShowQuoteModal(false)}
        source={quoteSource}
      />
    </>
  );
}
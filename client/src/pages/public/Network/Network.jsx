import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Receipt, Search, MapPin, ChevronRight } from 'lucide-react';
import { fetchPublicCities, setActiveCity } from './Cityservicesslice';
import LeadGeneration from '../../../components/common/LeadGeneration';
import { useState } from 'react';

export default function CityInteriorServices() {
  const dispatch = useDispatch();
  const { cities, activeCity, loading, error } = useSelector((s) => s.cityServices);

  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteSource, setQuoteSource] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch on mount
  useEffect(() => {
    dispatch(fetchPublicCities());
  }, [dispatch]);

  const openQuote = (question) => {
    setQuoteSource(question);
    setShowQuoteModal(true);
  };

  // Filter keywords by search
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
          <p className="text-greycarmine text-sm">Loading services...</p>
        </div>
      </div>
    );
  }

  // ── Error state ──────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-babyblossom flex items-center justify-center">
        <p className="text-red-400 text-sm">Failed to load: {error}</p>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-babyblossom">

        {/* ── Sticky Header ─────────────────────────────────────────────────── */}
        <div className="bg-babyblossom border-b border-gray-200 sticky top-0 z-10 shadow-sm pt-24">
          <div className="max-w-7xl mx-auto px-4 py-4">

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MapPin size={18} className="text-creamypeach" />
                <h1 className="text-2xl font-bold text-obsidianplum">SERVICES PLACE</h1>
              </div>
              <button
                onClick={() => openQuote(`Best Interior Designers in ${activeCity?.name}`)}
                className="hidden md:flex items-center gap-2 px-5 py-2.5 bg-creamypeach-dark text-white text-[11px] font-bold uppercase tracking-[0.18em] rounded-full hover:bg-obsidianplum transition-all"
              >
                <Receipt size={13} /> Get Free Quote
              </button>
            </div>

            {/* City tabs */}
            <div className="overflow-x-auto pb-1 -mb-1">
              <div className="flex gap-2 w-max px-1">
                {cities.map((city) => (
                  <button
                    key={city._id}
                    onClick={() => dispatch(setActiveCity(city))}
                    className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 border ${
                      activeCity?._id === city._id
                        ? 'bg-creamypeach text-white border-creamypeach-dark shadow-sm'
                        : 'bg-babyblossom text-white border-gray-200 hover:border-creamypeach hover:text-creamypeach'
                    }`}
                  >
                    {city.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Content ───────────────────────────────────────────────────────── */}
        <div className="max-w-7xl mx-auto px-4 py-8">

          {/* Header row + search */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-1 bg-creamypeach rounded-full" />
              <div>
                <h2 className="text-xl font-bold text-obsidianplum">
                  Interior Designers in {activeCity?.name}
                </h2>
                <p className="text-sm text-greycarmine">
                  {filteredKeywords.length} services · Click any card to get a free quote
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Search box */}
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-greycarmine" />
                <input
                  type="text"
                  placeholder="Search services..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 text-sm bg-white/10 border border-gray-600 rounded-full text-white placeholder-greycarmine focus:outline-none focus:border-creamypeach w-48"
                />
              </div>

              {/* Mobile quote button */}
              <button
                onClick={() => openQuote(`Best Interior Designers in ${activeCity?.name}`)}
                className="md:hidden flex items-center gap-1.5 px-4 py-2 bg-creamypeach-dark text-white text-[10px] font-bold uppercase tracking-widest rounded-full hover:bg-obsidianplum transition-all"
              >
                <Receipt size={11} /> Quote
              </button>
            </div>
          </div>

          {/* ── Keyword Cards — Question Format ───────────────────────────── */}
          {filteredKeywords.length === 0 ? (
            <div className="text-center py-16 text-greycarmine text-sm">
              No services found for "{searchTerm}"
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredKeywords.map((kw) => (
                <div
                  key={kw._id}
                  onClick={() => openQuote(kw.question)}
                  className="bg-babyblossom border border-onionwhite rounded-xl p-5 hover:border-creamypeach hover:shadow-md transition-all duration-200 cursor-pointer group"
                >
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-creamypeach mt-2 flex-shrink-0 group-hover:scale-125 transition-transform" />
                    <div className="flex-1 min-w-0">

                      {/* Question format — LLM / SEO friendly */}
                      <p className="text-white text-sm font-medium leading-snug group-hover:text-creamypeach transition-colors line-clamp-2">
                        {kw.question}
                      </p>

                      {/* Subtext — readable display */}
                      <p className="text-[11px] text-greycarmine mt-1 truncate">
                        {kw.displayText}
                      </p>

                      <div className="flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-[11px] text-creamypeach font-semibold">Get Free Quote</span>
                        <ChevronRight size={11} className="text-creamypeach" />
                      </div>

                    </div>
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
        source={quoteSource}   // "Best Modular Kitchen Interior Designers in Hyderabad?"
      />
    </>
  );
}
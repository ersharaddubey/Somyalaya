import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getProductsApi, getProductFacetsApi } from '../../../api/productApi';
import SEO from '../../../components/common/SEO';
import { mediaUrl, optimizeImage, srcSetFor } from '../../../utils/media';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const getImageUrl = imgPath => {
  if (!imgPath) return '';
  if (imgPath.startsWith('http')) return optimizeImage(imgPath);
  return mediaUrl(imgPath);
};

const DecorStore = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dynamic State Matrix जो एडमिन के कॉलम्स पर आधारित है
  const [selectedFilters, setSelectedFilters] = useState({
    style: [],
    construction: [],
    material: [],
    weaving: [],
    texture: [],
    pileThickness: [],
    room: [],
    areaRug: false
  });

  const [dynamicFilterPanel, setFilterPanel] = useState({
    style: [], construction: [], material: [], weaving: [], texture: [], pileThickness: [], room: []
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const requestId = useRef(0);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('');

  useEffect(() => {
    getProductFacetsApi()
      .then(({ data }) => setFilterPanel(prev => ({ ...prev, ...data.data })))
      .catch(err => console.error('Filter fetch error:', err));
  }, []);

  // Main Filtered Fetch Function
  const fetchProducts = async (nextPage = 1) => {
    const id = ++requestId.current;
    if (nextPage === 1) setLoading(true);
    else setLoadingMore(true);
    try {
      const params = { page: nextPage, limit: 24 };
      if (search.trim()) params.search = search.trim();
      if (sort) params.sort = sort;

      // एडमिन इनपुट्स के हिसाब से क्वेरी पैरामीटर्स जोड़ना
      if (selectedFilters.style.length > 0) params.style = selectedFilters.style.join(',');
      if (selectedFilters.construction.length > 0) params.construction = selectedFilters.construction.join(',');
      if (selectedFilters.material.length > 0) params.material = selectedFilters.material.join(',');
      if (selectedFilters.weaving.length > 0) params.weaving = selectedFilters.weaving.join(',');
      if (selectedFilters.texture.length > 0) params.texture = selectedFilters.texture.join(',');
      if (selectedFilters.pileThickness.length > 0) params.pileThickness = selectedFilters.pileThickness.join(',');
      if (selectedFilters.room.length > 0) params.room = selectedFilters.room.join(',');
      
      if (selectedFilters.areaRug) {
        params.areaRug = 'true';
      }

      const { data, headers } = await getProductsApi(params);
      if (id !== requestId.current) return; // filters changed while loading
      setProducts(prev => nextPage === 1 ? data.data || [] : [...prev, ...(data.data || [])]);
      setPage(nextPage);
      setTotalPages(Number(headers['x-total-pages']) || 1);
    } catch (err) {
      console.error('Decor Store fetch error:', err);
      if (id === requestId.current && nextPage === 1) setProducts([]);
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  };

  const filterStateKey = JSON.stringify([selectedFilters, search, sort]);

  useEffect(() => {
    const timer = setTimeout(() => fetchProducts(1), 300);
    return () => clearTimeout(timer);
  }, [filterStateKey]);

  const handleCheckboxChange = (category, optionValue) => {
    setSelectedFilters(prev => {
      if (category === 'areaRug') {
        return { ...prev, areaRug: !prev.areaRug };
      }
      const currentValues = prev[category] || [];
      const nextValues = currentValues.includes(optionValue)
        ? currentValues.filter(val => val !== optionValue)
        : [...currentValues, optionValue];
      return { ...prev, [category]: nextValues };
    });
  };

  const handleResetFilters = () => {
    setSelectedFilters({
      style: [],
      construction: [],
      material: [],
      weaving: [],
      texture: [],
      pileThickness: [],
      room: [],
      areaRug: false
    });
  };

  const priceLabel = product => {
    const startingPrice = product.startingPrice ?? product.sizes?.[0]?.price ?? 0;
    return (
      <div className="flex items-center gap-2">
        <span className="text-[9px] font-bold uppercase tracking-wider mr-0.5">From</span>
        <span className="font-black text-base">
          ₹{startingPrice?.toLocaleString('en-IN')}
        </span>
      </div>
    );
  };

  const formatLabel = (key) => {
    if (key === 'pileThickness') return 'Pile Thickness';
    return key.charAt(0).toUpperCase() + key.slice(1);
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-6 md:px-12 bg-bg text-ink">
      <SEO
        title="Decor Store | Buy Premium Home Decor Online | Somyalaya"
        description="Shop premium home decor and rugs online at Somyalaya. Filter by style, material, construction, and room to find the perfect piece for your space."
        url="https://www.somyalaya.com/decor-store"
        breadcrumbs={[
          { name: 'Home', url: 'https://www.somyalaya.com/' },
          { name: 'Decor Store', url: 'https://www.somyalaya.com/decor-store' },
        ]}
        customSchema={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Decor Store",
          url: "https://www.somyalaya.com/decor-store",
        }}
      />
      <div className="max-w-[1440px] mx-auto">
        <h1 className="sr-only">Decor Store | Premium Home Decor</h1>

        {/* Layout Framework Grid mapping Sidebar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search decor and rugs" aria-label="Search products" className="flex-1 border rounded-full px-5 py-2.5 text-sm bg-surface" />
          <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort products" className="border rounded-full px-4 py-2.5 text-sm bg-surface">
            <option value="">Newest</option>
            <option value="featured">Featured</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Dynamic Sidebar Navigation Filters */}
          <div className="w-full lg:w-64 shrink-0 bg-surface p-6 rounded-3xl h-fit border shadow-sm max-h-[80vh] overflow-y-auto sticky top-28">
            <div className="flex justify-between items-center mb-6 border-b pb-3">
              <h3 className="text-xs font-black uppercase tracking-widest">Filters</h3>
              <button 
                onClick={handleResetFilters}
                className="text-[9px] font-black uppercase transition-colors"
              >
                Reset All
              </button>
            </div>

            {/* Area Rug Checkbox */}
            <div className="mb-5 pb-4 border-b">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={selectedFilters.areaRug}
                  onChange={() => handleCheckboxChange('areaRug')}
                  className="w-4 h-4 rounded cursor-pointer"
                />
                <span className="text-xs font-black uppercase tracking-wider">Area Rugs Only</span>
              </label>
            </div>

            {/* Render Completely Dynamic Selection Mappings (No Hardcoding) */}
            {Object.keys(dynamicFilterPanel).map((category) => {
              if (dynamicFilterPanel[category].length === 0) return null;

              return (
                <div key={category} className="mb-5 pb-4 border-b last:border-none last:pb-0">
                  <h4 className="text-[10px] font-black uppercase tracking-wider mb-3">
                    {formatLabel(category)}
                  </h4>
                  <div className="space-y-2">
                    {dynamicFilterPanel[category].map((opt) => (
                      <label key={opt} className="flex items-center gap-3 cursor-pointer select-none group">
                        <input 
                          type="checkbox"
                          checked={selectedFilters[category]?.includes(opt) || false}
                          onChange={() => handleCheckboxChange(category, opt)}
                          className="w-4 h-4 rounded cursor-pointer"
                        />
                        <span className="text-xs font-bold transition-colors">{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Catalog Render Panel */}
          <div className="flex-1">
            {loading ? (
              <div className="flex items-center justify-center py-24">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2"></div>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-24 border bg-surface rounded-3xl">
                <p className="text-5xl mb-4 opacity-70">🛋️</p>
                <p className="font-bold uppercase tracking-wider text-xs">No product found.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map(product => (
                  <Link
                    to={`/decor-store/${product.slug}`}
                    key={product._id}
                    className="group bg-surface text-ink border border-line rounded-2xl overflow-hidden shadow-sm hover:border-brand hover:shadow-xl transition-all duration-300"
                  >
                    <div className="aspect-square w-full overflow-hidden">
                      {product.images?.[0] ? (
                        <img loading="lazy" decoding="async"
                          src={getImageUrl(product.images[0])}
                          srcSet={srcSetFor(product.images[0], [320, 600, 900])}
                          sizes="(min-width: 1024px) 25vw, 100vw"
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">🖼️</div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-[9px] font-black uppercase tracking-widest mb-1">{product.category}</p>
                      <h3 className="text-sm font-bold line-clamp-1 mb-1.5">{product.name}</h3>
                      {priceLabel(product)}
                      {product.sizes?.every(s => s.stock === 0) && (
                        <p className="text-[10px] font-black uppercase mt-1">Out of Stock</p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
            {!loading && page < totalPages && (
              <div className="text-center mt-8">
                <button type="button" onClick={() => fetchProducts(page + 1)} disabled={loadingMore} className="sy-button-primary px-6 py-3 uppercase text-xs font-bold">
                  {loadingMore ? 'Loading...' : 'Load more'}
                </button>
              </div>
            )}
          </div>
          
        </div>

      </div>
    </div>
  );
};

export default DecorStore;
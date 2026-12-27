import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getProductsApi } from '../../../api/productApi';
import SEO from '../../../components/common/SEO';
import { mediaUrl, optimizeImage } from '../../../utils/media';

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

  // API से सभी प्रोडक्ट्स को बिना फ़िल्टर के एक बार फेच करने के लिए (यूनीक फ़िल्टर्स निकालने के लिए)
  const [allExistingProducts, setAllExistingProducts] = useState([]);

  useEffect(() => {
    // स्टोर में मौजूद सभी प्रोडक्ट्स को एक बार फेच करें ताकि फ़िल्टर पैनल की वैल्यूज एडमिन डेटा से ऑटो-जेनरेट हों
    getProductsApi({ sort: 'featured' })
      .then(({ data }) => setAllExistingProducts(data.data || []))
      .catch(() => setAllExistingProducts([]));
  }, []);

  // ऑटोमैटिक फ़िल्टर मैट्रिक्स जनरेटर (जो डेटा एडमिन में भरा गया है, सिर्फ वही यहाँ दिखेगा)
  const dynamicFilterPanel = useMemo(() => {
    const panel = {
      style: new Set(),
      construction: new Set(),
      material: new Set(),
      weaving: new Set(),
      texture: new Set(),
      pileThickness: new Set(),
      room: new Set()
    };

    allExistingProducts.forEach(product => {
      if (product.style) panel.style.add(product.style.trim());
      if (product.construction) panel.construction.add(product.construction.trim());
      if (product.material) panel.material.add(product.material.trim());
      if (product.weaving) panel.weaving.add(product.weaving.trim());
      if (product.texture) panel.texture.add(product.texture.trim());
      if (product.pileThickness) panel.pileThickness.add(product.pileThickness.trim());
      
      if (product.room) {
        const roomsArr = Array.isArray(product.room) 
          ? product.room 
          : product.room.split(',').map(r => r.trim());
        roomsArr.forEach(r => { if(r) panel.room.add(r); });
      }
    });

    return {
      style: Array.from(panel.style).sort(),
      construction: Array.from(panel.construction).sort(),
      material: Array.from(panel.material).sort(),
      weaving: Array.from(panel.weaving).sort(),
      texture: Array.from(panel.texture).sort(),
      pileThickness: Array.from(panel.pileThickness).sort(),
      room: Array.from(panel.room).sort()
    };
  }, [allExistingProducts]);

  // Main Filtered Fetch Function
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};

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

      const { data } = await getProductsApi(params);
      setProducts(data.data || []);
    } catch (err) {
      console.error('Decor Store fetch error:', err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const filterStateKey = JSON.stringify(selectedFilters);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300);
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
                        <img
                          src={getImageUrl(product.images[0])}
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
          </div>
          
        </div>

      </div>
    </div>
  );
};

export default DecorStore;
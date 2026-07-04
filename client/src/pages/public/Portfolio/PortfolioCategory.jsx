import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft } from 'lucide-react';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const SLUG_TO_NAME = {
  'kitchen-design': 'Kitchen Design',
  'primary-suite': 'Primary Suite',
  'living-area': 'Living Area',
  'bath-wellness': 'Bath & Wellness',
  'dining': 'Dining',
  'guest-suite': 'Guest Suite',
  'youth-spaces': 'Youth Spaces',
  'wardrobe-systems': 'Wardrobe Systems',
  'display-serving': 'Display & Serving',
  'bar-lounge': 'Bar & Lounge',
  'sink-fixture': 'Sink & Fixture',
  'space-optimisation': 'Space Optimisation',
  'focus-studio': 'Focus Studio',
  'entry-portal': 'Entry Portal',
  'wall-architecture': 'Wall Architecture',
  'colour-paint': 'Colour & Paint',
  'surface-coverings': 'Surface Coverings',
  'flooring': 'Flooring',
  'tile-stone': 'Tile & Stone',
  'ceiling-volume': 'Ceiling Volume',
  'media-console': 'Media Console',
  'meditation-nook': 'Meditation Nook',
  'study-library': 'Study & Library',
  'light-glass': 'Light & Glass',
  'doors-passage': 'Doors & Passage',
  'ascent-stair': 'Ascent Stair',
  'terrace-living': 'Terrace Living',
  'signature-projects': 'Signature Projects',
  'bespoke-artifacts': 'Bespoke Artifacts',
  'fixed-woodwork': 'Fixed Woodwork',
  'loose-furniture-layout': 'Loose Furniture Layout',
  'space-planning': 'Space Planning',
  'lighting-design': 'Lighting Design',
  '3d-visualization-rendering': '3D Visualization & Rendering',
  'sustainable-design': 'Sustainable Design',
  'living': 'Living',
  'organisation': 'Organisation',
  'materiality': 'Materiality',
  'details': 'Details',
  'custom-furniture': 'Custom Furniture',
  'other': 'Other'
};
const fromSlug = slug => SLUG_TO_NAME[slug] || slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
const imgSrc = url => {
  if (!url) return null;
  return url.startsWith('http') ? url : `${BASE}${url}`;
};
const Shimmer = ({
  className
}) => <div className={`bg-gradient-to-r from-[#ede9e3] via-[#e5e0d8] to-[#ede9e3] animate-pulse ${className}`} />;
export default function PortfolioCategoryPage() {
  const {
    category,
    subCategory
  } = useParams();
  const categoryName = fromSlug(category || '');
  const subCategoryName = subCategory ? fromSlug(subCategory) : null;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState({
    open: false,
    images: [],
    index: 0
  });
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          category: categoryName
        });
        if (subCategoryName) params.append('subCategory', subCategoryName);
        const res = await fetch(`${BASE}/api/public/portfolio?${params}`);
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [category, subCategory]);
  const openLightbox = (images, index) => setLightbox({
    open: true,
    images,
    index
  });
  const closeLightbox = () => setLightbox({
    open: false,
    images: [],
    index: 0
  });
  const prevImg = () => setLightbox(lb => ({
    ...lb,
    index: (lb.index - 1 + lb.images.length) % lb.images.length
  }));
  const nextImg = () => setLightbox(lb => ({
    ...lb,
    index: (lb.index + 1) % lb.images.length
  }));
  return <>
      
      {lightbox.open && <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={closeLightbox}>
          <button onClick={closeLightbox} className="absolute top-4 right-4 text-white text-2xl bg-babyblossom/10 hover:bg-babyblossom/20 rounded-full w-10 h-10 flex items-center justify-center">✕</button>
          {lightbox.images.length > 1 && <>
            <button onClick={e => {
          e.stopPropagation();
          prevImg();
        }} className="absolute left-4 text-white text-2xl bg-babyblossom/10 hover:bg-babyblossom/20 rounded-full w-10 h-10 flex items-center justify-center">‹</button>
            <button onClick={e => {
          e.stopPropagation();
          nextImg();
        }} className="absolute right-4 text-white text-2xl bg-babyblossom/10 hover:bg-babyblossom/20 rounded-full w-10 h-10 flex items-center justify-center">›</button>
          </>}
          <img src={imgSrc(lightbox.images[lightbox.index])} alt="" className="max-h-[85vh] max-w-[90vw] object-contain rounded-xl" onClick={e => e.stopPropagation()} />
          {lightbox.images.length > 1 && <div className="absolute bottom-4 text-white/60 text-sm">{lightbox.index + 1} / {lightbox.images.length}</div>}
        </div>}

      <div className="bg-babyblossom min-h-screen text-obsidianplum">

        
        <header className="px-6 md:px-20 pt-24 pb-10 border-b border-onionwhite">
          
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-greycarmine mb-4">
            <Link to="/" className="hover:text-creamypeach-dark transition">Home</Link>
            <span>/</span>
            <Link to={`/portfolio/${category}`} className="hover:text-creamypeach-dark transition">{categoryName}</Link>
            {subCategoryName && <>
              <span>/</span>
              <span className="text-creamypeach-dark">{subCategoryName}</span>
            </>}
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-creamypeach-dark mb-2">
                Portfolio / {categoryName}
              </p>
              <h1 className="text-4xl md:text-6xl font-light uppercase leading-[0.9]">
                {subCategoryName ? <>{subCategoryName.split(' ')[0]} <span className="italic text-creamypeach-dark">{subCategoryName.split(' ').slice(1).join(' ')}</span></> : <>{categoryName.split(' ')[0]} <span className="italic text-creamypeach-dark">{categoryName.split(' ').slice(1).join(' ')}</span></>}
              </h1>
              {!loading && <p className="text-sm text-greycarmine mt-3">{items.length} projects</p>}
            </div>
            <Link to={subCategoryName ? `/portfolio/${category}` : '/'} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-greycarmine hover:text-obsidianplum transition">
              <ArrowLeft size={12} /> Back
            </Link>
          </div>
        </header>

        
        <div className="px-6 md:px-16 py-10 pb-20">
          {loading ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({
            length: 6
          }).map((_, i) => <div key={i} className="bg-babyblossom rounded-3xl border border-onionwhite overflow-hidden">
                  <Shimmer className="h-[260px] w-full" />
                  <div className="p-6 space-y-2">
                    <Shimmer className="h-3 w-2/5 rounded-full" />
                    <Shimmer className="h-5 w-3/4 rounded-full" />
                    <Shimmer className="h-3 w-full rounded-full" />
                  </div>
                </div>)}
            </div> : items.length === 0 ? <div className="text-center py-24">
              <p className="text-2xl font-light text-greycarmine mb-2">Koi project nahi mila</p>
              <p className="text-sm text-greycarmine">Is category mein abhi koi designer ne project nahi daala.</p>
              <Link to="/" className="inline-flex items-center gap-2 mt-6 text-[11px] font-bold uppercase tracking-widest text-creamypeach-dark hover:underline">
                <ArrowLeft size={12} /> Home par jaayein
              </Link>
            </div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item, idx) => {
            const allImages = [item.imageUrl, item.afterImageUrl, item.renderImageUrl, ...(item.galleryUrls || [])].filter(Boolean);
            const coverImg = item.afterImageUrl || item.imageUrl || item.renderImageUrl || item.galleryUrls?.[0];
            return <div key={item._id || idx} className="bg-babyblossom rounded-3xl overflow-hidden border border-onionwhite group cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_64px_rgba(26,23,20,0.12)]">
                    
                    <div className="relative h-[260px] bg-onionwhite overflow-hidden" onClick={() => allImages.length && openLightbox(allImages, 0)}>
                      {coverImg ? <img src={imgSrc(coverImg)} alt={item.subCategory} className="w-full h-full object-cover transition-transform duration-[600ms] group-hover:scale-105" /> : <div className="w-full h-full flex items-center justify-center text-greycarmine text-sm">No Image</div>}

                      
                      <span className="absolute top-4 left-4 bg-babyblossom/90 backdrop-blur-md rounded-full px-3 py-1 text-[9px] font-bold tracking-[0.15em] uppercase">
                        {String(idx + 1).padStart(2, '0')}
                      </span>

                      
                      {allImages.length > 1 && <span className="absolute top-4 right-4 bg-black/50 text-white rounded-full px-2.5 py-1 text-[9px] font-bold">
                          +{allImages.length} photos
                        </span>}

                      {item.isFeatured && <span className="absolute bottom-4 left-4 bg-creamypeach-dark text-white rounded-full px-2.5 py-1 text-[8px] font-bold tracking-widest uppercase">
                          Featured
                        </span>}
                    </div>

                    
                    <div className="px-6 pt-5 pb-6">
                      <p className="text-[9px] font-bold tracking-[0.25em] uppercase text-creamypeach-dark mb-1">
                        {item.category}
                      </p>
                      <h3 className="text-xl font-light uppercase text-obsidianplum leading-tight mb-2">
                        {item.subCategory || 'Untitled'}
                      </h3>

                      {item.description && <p className="text-xs text-greycarmine leading-relaxed line-clamp-2 mb-4">
                          {item.description}
                        </p>}

                      
                      <div className="flex items-center justify-between pt-4 border-t border-onionwhite">
                        <Link to={`/designers/${item.designerId}`} className="flex items-center gap-2 group/des" onClick={e => e.stopPropagation()}>
                          {item.designerAvatar ? <img src={imgSrc(item.designerAvatar)} alt={item.designerName} className="w-7 h-7 rounded-full object-cover border border-onionwhite" /> : <div className="w-7 h-7 rounded-full bg-onionwhite flex items-center justify-center text-[10px] font-bold text-greycarmine">
                              {item.designerName?.charAt(0) || 'D'}
                            </div>}
                          <span className="text-[11px] font-medium text-greycarmine group-hover/des:text-creamypeach-dark transition">
                            {item.designerName || 'Designer'}
                          </span>
                        </Link>

                        {allImages.length > 0 && <button onClick={() => openLightbox(allImages, 0)} className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-obsidianplum hover:text-creamypeach-dark transition">
                            View <ArrowRight size={11} />
                          </button>}
                      </div>
                    </div>

                    
                    {item.galleryUrls?.length > 0 && <div className="px-6 pb-5 flex gap-2 overflow-x-auto">
                        {item.galleryUrls.slice(0, 4).map((url, i) => <img key={i} src={imgSrc(url)} alt="" onClick={() => openLightbox(allImages, i + 3)} className="h-12 w-12 object-cover rounded-lg border border-onionwhite shrink-0 cursor-pointer hover:opacity-80 transition" />)}
                        {item.galleryUrls.length > 4 && <div onClick={() => openLightbox(allImages, 3)} className="h-12 w-12 rounded-lg border border-onionwhite bg-babyblossom flex items-center justify-center text-[10px] font-bold text-greycarmine shrink-0 cursor-pointer hover:bg-onionwhite transition">
                            +{item.galleryUrls.length - 4}
                          </div>}
                      </div>}
                  </div>;
          })}
            </div>}
        </div>
      </div>
    </>;
}

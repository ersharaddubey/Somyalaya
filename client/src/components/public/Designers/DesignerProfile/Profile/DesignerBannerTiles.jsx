import { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { fetchUnsplashImages } from '../../../../../services/unsplashService';
export default function DesignerBannerTiles({
  specialty
}) {
  const [bannerImg, setBannerImg] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const loadImage = async () => {
      try {
        const data = await fetchUnsplashImages(specialty || 'luxury interior design architecture', 1);
        if (data && data.length > 0) {
          setBannerImg(data[0].image);
        }
      } catch (err) {
        console.error("Error fetching header banner image:", err);
      } finally {
        setLoading(false);
      }
    };
    loadImage();
  }, [specialty]);
  if (loading || !bannerImg) {
    return <div className="w-full h-full bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 animate-pulse flex items-center justify-center">
        <span className="text-greycarmine text-xs tracking-[0.2em] uppercase font-semibold">
          Loading Signature Space...
        </span>
      </div>;
  }
  return <div className="w-full h-full absolute inset-0 transition-all duration-700 ease-in-out group">
      
      
      <img src={bannerImg} className="w-full h-full object-cover filter brightness-[0.82] contrast-[1.03] saturate-[0.9] transition-transform duration-[4000ms] group-hover:scale-103" alt="Studio Blueprint" />

      
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-black/20 p-6 flex items-start justify-between">
        
        
        <div className="bg-obsidianplum/80 backdrop-blur-md border border-white/10 px-3 py-1 rounded-full shadow-lg z-10">
          <span className="text-[9px] font-bold tracking-widest text-greycarmine uppercase flex items-center gap-1.5">
            <Sparkles size={10} className="text-amber-400 animate-pulse" />
            Space Moodboard
          </span>
        </div>
      </div>
    </div>;
}

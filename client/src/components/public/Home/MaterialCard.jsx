import React from 'react';
import { Sparkles } from 'lucide-react';
import { mediaUrl, optimizeImage } from '../../../utils/media';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const getImageUrl = item => {
  if (!item?.image) return 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=800';
  if (item.image.startsWith('http')) return optimizeImage(item.image);
  return mediaUrl(item.image);
};
export const MaterialCard = ({
  item,
  offset,
  onClick
}) => {
  const isAiGenerated = item._id && item._id.toString().length !== 24;
  return <div className="p-6 border rounded-2xl space-y-4 hover:shadow-md transition-all duration-300 group cursor-pointer relative animate-fade-in" style={{
    marginTop: offset ? '3rem' : '0'
  }} onClick={onClick}>
      {isAiGenerated && <div className="absolute top-8 right-8 z-10 px-2.5 py-1 rounded-md text-[8px] font-bold tracking-widest uppercase flex items-center gap-1 border">
          <Sparkles size={8} className="animate-pulse" /> Live Stock
        </div>}
      <div className="h-48 rounded-xl overflow-hidden relative">
        <img loading="lazy" decoding="async" src={getImageUrl(item)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={item.title} onError={e => {
        e.target.src = 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=800';
      }} />
      </div>
      <div>
        <h4 className="font-bold text-xs uppercase tracking-wider line-clamp-1">{item.title}</h4>
        {item.description && <p className="text-[11px] mt-2 line-clamp-2">{item.description}</p>}
      </div>
    </div>;
};
export const SkeletonCard = ({
  offset
}) => <div className="p-6 border rounded-2xl space-y-4 animate-pulse" style={{
  marginTop: offset ? '3rem' : '0'
}}>
    <div className="h-48 rounded-xl" />
    <div className="h-4 rounded w-3/4" />
  </div>;

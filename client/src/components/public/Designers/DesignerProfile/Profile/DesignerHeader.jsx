import React, { useState, useEffect } from 'react';
import { Share2, MapPin, Award } from 'lucide-react';
import VerifiedBadge from '../../../../common/VerifiedBadge';
import DesignerBannerTiles from './DesignerBannerTiles';

export default function DesignerHeader({
  designer,
  imgSrc,
  onShare
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const imagePath = designer?.avatar || designer?.profileImage;
  const resolvedImgSrc = imagePath
    ? imagePath.startsWith('data:image')
      ? imagePath // Base64 string ko direct inject karein
      : imgSrc(imagePath) // URL paths ko process hone dein
    : null;


  useEffect(() => {
    setImgFailed(false);
  }, [designer?.avatar, designer?.profileImage]);

  return (
    <div className="w-full rounded-2xl border overflow-hidden shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] relative group">
      
      <div className="w-full h-56 sm:h-64 bg-surface relative overflow-hidden">
        <DesignerBannerTiles specialty={designer?.headline || designer?.specialization} />
      </div>

      <div className="p-6 pt-16 sm:pt-6 relative flex flex-col sm:flex-row justify-between items-start sm:items-end gap-5">
        
        {/* Profile Image Container */}
        <div className="absolute -top-12 left-6 w-24 h-24 bg-brand-soft rounded-2xl shadow-md border-4 flex items-center justify-center overflow-hidden z-20">
          {resolvedImgSrc && !imgFailed ? (
            <img loading="lazy" decoding="async" 
              src={resolvedImgSrc} 
              className="w-full h-full object-cover" 
              alt={designer?.name} 
              onError={() => setImgFailed(true)} 
            />
          ) : (
            <span className="text-3xl font-extrabold">
              {designer?.name ? designer.name.charAt(0).toUpperCase() : 'S'}
            </span>
          )}
        </div>

        <div className="w-full sm:w-auto mt-2 sm:mt-0 pl-0 sm:pl-28">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">{designer?.name}{designer?.isVerified && <VerifiedBadge />}</h1>
            {designer?.experience && (
              <span className="text-[9px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 uppercase tracking-widest shadow-xs">
                <Award size={10} className="" />
                {designer.experience} Yrs
              </span>
            )}
          </div>
          
          <p className="text-xs font-bold mt-1.5 uppercase tracking-wider">
            {designer?.headline || designer?.specialization || 'Interior Architect & Space Consultant'}
          </p>

          <div className="flex items-center gap-4 mt-3 text-xs font-medium">
            {designer?.city && (
              <span className="flex items-center gap-1">
                <MapPin size={13} className="" />
                {designer.city}
              </span>
            )}
            {designer?.signatureStyle && (
              <span className="px-2.5 py-0.5 rounded-md border font-bold uppercase tracking-wider text-[9px]">
                ✨ {designer.signatureStyle}
              </span>
            )}
          </div>
        </div>

        <button onClick={onShare} className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 border border-transparent shadow-sm shrink-0 sm:mb-1">
          <Share2 size={13} />
          <span>Share Profile</span>
        </button>

      </div>
    </div>
  );
}
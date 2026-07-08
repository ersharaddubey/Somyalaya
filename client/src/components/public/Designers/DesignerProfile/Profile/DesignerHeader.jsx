import React from 'react';
import { Share2, MapPin, Award } from 'lucide-react';
import DesignerBannerTiles from './DesignerBannerTiles';
export default function DesignerHeader({
  designer,
  imgSrc,
  onShare
}) {
  return <div className="w-full bg-babyblossom rounded-2xl border border-onionwhite overflow-hidden shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] relative group">
      
      
      <div className="w-full h-56 sm:h-64 bg-onionwhite relative overflow-hidden">
        <DesignerBannerTiles specialty={designer?.specialty} />
      </div>

      
      <div className="p-6 pt-16 sm:pt-6 relative flex flex-col sm:flex-row justify-between items-start sm:items-end gap-5">
        
        
        <div className="absolute -top-12 left-6 w-24 h-24 bg-gradient-to-tr from-zinc-800 to-zinc-900 rounded-2xl shadow-md border-4 border-babyblossom flex items-center justify-center overflow-hidden z-20">
          {designer?.profileImage ? <img src={imgSrc(designer.profileImage)} className="w-full h-full object-cover" alt={designer?.name} /> : <span className="text-3xl font-extrabold text-white">
              {designer?.name ? designer.name.charAt(0).toUpperCase() : 'S'}
            </span>}
        </div>

        
        <div className="w-full sm:w-auto mt-2 sm:mt-0 pl-0 sm:pl-28">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold text-obsidianplum tracking-tight">{designer?.name}</h1>
            {designer?.experience && <span className="bg-obsidianplum text-white text-[9px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 uppercase tracking-widest shadow-xs">
                <Award size={10} className="text-amber-400" />
                {designer.experience} Yrs
              </span>}
          </div>
          
          <p className="text-xs font-bold text-greycarmine mt-1.5 uppercase tracking-wider">
            {designer?.specialty || 'Interior Architect & Space Consultant'}
          </p>

          <div className="flex items-center gap-4 mt-3 text-greycarmine text-xs font-medium">
            {designer?.location && <span className="flex items-center gap-1">
                <MapPin size={13} className="text-greycarmine" />
                {designer.location}
              </span>}
            {designer?.stylePreference && <span className="bg-babyblossom px-2.5 py-0.5 rounded-md border border-onionwhite/60 text-greycarmine font-bold uppercase tracking-wider text-[9px]">
                ✨ {designer.stylePreference}
              </span>}
          </div>
        </div>

        
        <button onClick={onShare} className="w-full sm:w-auto bg-obsidianplum hover:bg-greycarmine text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 border border-transparent shadow-sm shrink-0 sm:mb-1">
          <Share2 size={13} />
          <span>Share Profile</span>
        </button>

      </div>
    </div>;
}

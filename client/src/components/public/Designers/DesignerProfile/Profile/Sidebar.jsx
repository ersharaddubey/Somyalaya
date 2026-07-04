import { Briefcase, Layers, Columns, ListChecks, ExternalLink } from 'lucide-react';
import { SOCIAL_ICONS } from '../utils/constants';
import { scrollToProject } from '../utils/helpers';
const getSocialsObject = socials => {
  if (!socials) return {};
  if (socials instanceof Map) return Object.fromEntries(socials);
  if (typeof socials === 'object') return socials;
  return {};
};
export default function Sidebar({
  designer
}) {
  const socialsObj = getSocialsObject(designer.socials);
  const socialsEntries = Object.entries(socialsObj).filter(([, v]) => v);
  return <div className="space-y-5 lg:col-span-1 lg:sticky lg:top-20 font-sans">
      
      
      {designer.portfolio?.length > 0 && <div className="bg-glass-sidebar border border-glass-light shadow-sidebar-depth backdrop-blur-md rounded-xl p-4 space-y-3">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-white/70 flex items-center gap-1.5 border-b border-glass-subtle pb-2">
            <ListChecks size={14} className="text-white/60" />
            <span>Project Blueprints Index</span>
          </h3>
          <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
            {designer.portfolio.map((item, idx) => <button key={idx} onClick={() => scrollToProject(idx)} className="w-full text-left flex items-start gap-2.5 p-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-glass-subtle transition group">
                <span className="text-[10px] bg-white/10 text-white/80 group-hover:bg-white group-hover:text-[#152530] px-1.5 py-0.5 rounded shrink-0 mt-0.5 transition-colors">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="space-y-0.5 flex-1 min-w-0">
                  <p className="text-xs font-bold text-white group-hover:text-white line-clamp-1 truncate">
                    {item.title}
                  </p>
                  <div className="flex items-center gap-1 flex-wrap text-[9px] uppercase tracking-wider font-semibold">
                    {item.category && <span className="text-white/50">{item.category}</span>}
                    {item.subCategory && <span className="text-white/40 normal-case font-medium truncate">• {item.subCategory}</span>}
                  </div>
                </div>
              </button>)}
          </div>
        </div>}

      
      {designer.featuredServices?.length > 0 && <div className="bg-glass-sidebar border border-glass-light shadow-sidebar-depth backdrop-blur-md rounded-xl p-5">
          <h3 className="text-xs font-bold uppercase tracking-widest text-white/70 mb-3">Service Specializations</h3>
          <div className="flex flex-wrap gap-1.5">
            {designer.featuredServices.map((s, i) => <span key={i} className="text-xs font-medium text-white/90 bg-white/5 border border-glass-subtle px-2.5 py-1 rounded-lg">
                {s}
              </span>)}
          </div>
        </div>}

      
      {socialsEntries.length > 0 && <div className="bg-glass-sidebar border border-glass-light shadow-sidebar-depth backdrop-blur-md rounded-xl p-5">
          <h3 className="text-xs font-bold uppercase tracking-widest text-white/70 mb-3">Verified Links</h3>
          <div className="space-y-1">
            {socialsEntries.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noreferrer" className="flex items-center justify-between hover:bg-white/5 border border-transparent hover:border-glass-subtle rounded-xl p-2 transition group text-white/80 hover:text-white">
                <span className="text-xs font-semibold capitalize flex items-center gap-2">
                  <span className="brightness-120">{SOCIAL_ICONS[k.toLowerCase()] || '🔗'}</span> {k}
                </span>
                <ExternalLink size={12} className="text-white/60 group-hover:text-white transition" />
              </a>)}
          </div>
        </div>}

    </div>;
}

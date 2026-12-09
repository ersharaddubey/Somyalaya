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
      
      
      {designer.portfolio?.length > 0 && <div className="bg-surface text-ink border border-line shadow-md rounded-xl p-4 space-y-3">
          <h3 className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-1.5 border-b pb-2">
            <ListChecks size={14} className="" />
            <span>Project Blueprints Index</span>
          </h3>
          <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
            {designer.portfolio.map((item, idx) => <button key={idx} onClick={() => scrollToProject(idx)} className="w-full text-left flex items-start gap-2.5 p-2 rounded-lg bg-surface-soft text-ink border border-line transition group hover:bg-brand-soft">
                <span className="text-[10px] bg-brand-soft text-brand px-1.5 py-0.5 rounded shrink-0 mt-0.5 transition-colors">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="space-y-0.5 flex-1 min-w-0">
                  <p className="text-xs font-bold line-clamp-1 truncate">
                    {item.title}
                  </p>
                  <div className="flex items-center gap-1 flex-wrap text-[9px] uppercase tracking-wider font-semibold">
                    {item.category && <span className="">{item.category}</span>}
                    {item.subCategory && <span className="normal-case font-medium truncate">• {item.subCategory}</span>}
                  </div>
                </div>
              </button>)}
          </div>
        </div>}

      
      {designer.featuredServices?.length > 0 && <div className="bg-surface border shadow-sidebar-depth  rounded-xl p-5">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-3">Service Specializations</h3>
          <div className="flex flex-wrap gap-1.5">
            {designer.featuredServices.map((s, i) => <span key={i} className="text-xs font-medium bg-surface-soft text-ink border border-line px-2.5 py-1 rounded-lg">
                {s}
              </span>)}
          </div>
        </div>}

      
      {socialsEntries.length > 0 && <div className="bg-surface border shadow-sidebar-depth  rounded-xl p-5">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-3">Verified Links</h3>
          <div className="space-y-1">
            {socialsEntries.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noreferrer" className="flex items-center justify-between bg-surface-soft text-ink border border-line rounded-xl p-2 transition group hover:bg-brand-soft">
                <span className="text-xs font-semibold capitalize flex items-center gap-2">
                  <span className="brightness-120">{SOCIAL_ICONS[k.toLowerCase()] || '🔗'}</span> {k}
                </span>
                <ExternalLink size={12} className="transition" />
              </a>)}
          </div>
        </div>}

    </div>;
}

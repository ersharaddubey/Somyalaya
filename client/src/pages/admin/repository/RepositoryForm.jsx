import React from 'react';
const BLOG_CATEGORIES = ["modular-kitchen", "master-bedroom", "living-room", "bathroom", "dining-room", "guest-bedroom", "kids-bedroom", "wardrobe", "crockery-units", "home-bar", "kitchen-sinks", "space-saving", "home-office", "foyer", "wall-decor", "wall-paint", "wallpaper", "flooring", "tiles", "false-ceiling", "tv-unit", "pooja-room", "study-room", "window", "door", "staircase", "balcony", "livspace-homes", "PaletteStaging"];
const RepositoryForm = ({
  category,
  setCategory
}) => <div className="border-b border-onionwhite pb-6">
    <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 bg-babyblossom rounded-2xl border border-onionwhite">
      {BLOG_CATEGORIES.map(cat => <button key={cat} onClick={() => setCategory(cat)} className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-200 whitespace-nowrap ${category === cat ? 'bg-onionwhite text-creamypeach border border-obsidianplum' : 'bg-babyblossom text-greycarmine hover:bg-babyblossom hover:text-obsidianplum border border-onionwhite'}`}>
          {cat === 'PaletteStaging' ? '🎨 Palette Staging' : cat.replace(/-/g, ' ')}
        </button>)}
    </div>
  </div>;
export default RepositoryForm;

import React from 'react';
const BLOG_CATEGORIES = ["modular-kitchen", "master-bedroom", "living-room", "bathroom", "dining-room", "guest-bedroom", "kids-bedroom", "wardrobe", "crockery-units", "home-bar", "kitchen-sinks", "space-saving", "home-office", "foyer", "wall-decor", "wall-paint", "wallpaper", "flooring", "tiles", "false-ceiling", "tv-unit", "pooja-room", "study-room", "window", "door", "staircase", "balcony", "livspace-homes"];
const ConceptBody = ({
  category,
  setCategory,
  file,
  setFile,
  isEditing,
  currentImagePreview
}) => <div className="space-y-6">
    
    <div className="space-y-2">
      <label className="text-[10px] font-bold uppercase tracking-widest px-1">
        Architectural Layout Assignment
      </label>
      <select value={category} onChange={e => setCategory(e.target.value)} className="w-full p-4 rounded-xl font-bold outline-none border transition-all text-xs uppercase tracking-wider cursor-pointer">
        {BLOG_CATEGORIES.map(cat => <option key={cat} value={cat}>
            {cat.replace(/-/g, ' ').toUpperCase()}
          </option>)}
      </select>
    </div>

    
    <div className="space-y-3">
      <label className="text-[10px] font-bold uppercase tracking-widest px-1">
        {isEditing ? 'Overwrite Layout Image (Optional)' : 'Upload Premium Visual Layout (High-Res JPG/PNG)'}
      </label>

      {isEditing && currentImagePreview && !file && <div className="mb-2 px-1 flex items-center gap-4 p-3 rounded-xl border">
          <div className="h-14 w-20 bg-surface rounded-lg overflow-hidden border">
            <img loading="lazy" decoding="async" src={currentImagePreview} className="h-full w-full object-cover" alt="Current asset" />
          </div>
          <p className="text-[11px] font-bold">Currently deployed live asset image.</p>
        </div>}

      <div className="relative border-2 border-dashed p-8 rounded-2xl text-center transition-all duration-300 group cursor-pointer">
        <input type="file" onChange={e => setFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
        <div className="transition-colors">
          <span className="text-2xl mb-1 block">📷</span>
          <p className="font-bold text-[11px] uppercase tracking-widest">
            {file ? `Selected Asset: ${file.name}` : 'Click or drag layout asset image to mount'}
          </p>
        </div>
      </div>
    </div>
  </div>;
export default ConceptBody;

import React from 'react';
import { Layers, Loader2, Edit2, Trash2 } from 'lucide-react';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const SUB_CATEGORIES = ['MODULAR KITCHEN', 'MASTER BEDROOM', 'LIVING ROOM', 'BATHROOM', 'DINING ROOM', 'GUEST BEDROOM', 'KIDS BEDROOM', 'WARDROBE', 'CROCKERY UNITS', 'HOME BAR', 'KITCHEN SINKS', 'SPACE SAVING', 'HOME OFFICE', 'FOYER', 'WALL DECOR', 'WALL PAINT', 'WALLPAPER', 'FLOORING', 'TILES', 'FALSE CEILING', 'TV UNIT', 'POOJA ROOM', 'STUDY ROOM', 'WINDOW', 'DOOR', 'STAIRCASE', 'BALCONY'];
const getImageUrl = item => {
  if (!item?.image) return 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=800&auto=format&fit=crop';
  return `${BASE_URL}${item.image.startsWith('/') ? item.image : '/' + item.image}`;
};
const PaletteBody = ({
  filteredMaterials,
  loading,
  activeSubCategory,
  setActiveSubCategory,
  onEdit,
  onDelete
}) => <div>
    
    <div className="flex flex-wrap gap-1.5 mb-6 p-2 bg-babyblossom rounded-2xl border border-onionwhite max-h-32 overflow-y-auto">
      <button onClick={() => setActiveSubCategory('ALL')} className={`px-3 py-1.5 rounded-xl text-[9px] font-bold uppercase tracking-widest whitespace-nowrap transition-all ${activeSubCategory === 'ALL' ? 'bg-onionwhite text-creamypeach' : 'bg-babyblossom text-greycarmine border border-onionwhite hover:text-greycarmine'}`}>
        All
      </button>
      {SUB_CATEGORIES.map(cat => <button key={cat} onClick={() => setActiveSubCategory(cat)} className={`px-3 py-1.5 rounded-xl text-[9px] font-bold uppercase tracking-widest whitespace-nowrap transition-all ${activeSubCategory === cat ? 'bg-onionwhite text-creamypeach' : 'bg-babyblossom text-greycarmine border border-onionwhite hover:text-greycarmine'}`}>
          {cat}
        </button>)}
    </div>

    
    {loading ? <div className="flex flex-col items-center justify-center py-32 gap-3 text-greycarmine">
        <Loader2 className="animate-spin text-greycarmine" size={32} />
        <p className="text-sm font-medium">Fetching architectural items...</p>
      </div> : filteredMaterials.length === 0 ? <div className="text-center py-32 bg-babyblossom rounded-2xl border border-dashed border-onionwhite p-8">
        <Layers className="mx-auto text-greycarmine mb-3" size={40} />
        <p className="text-sm font-medium text-greycarmine">No finishes available in this block.</p>
      </div> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMaterials.map((mat, index) => <div key={mat._id} className={`group bg-babyblossom p-4 rounded-2xl border border-onionwhite/60 shadow-sm hover:shadow-md transition-all flex flex-col relative ${index % 2 === 1 ? 'md:mt-8' : ''}`}>
            <div className="aspect-square bg-onionwhite rounded-xl overflow-hidden relative">
              <img src={getImageUrl(mat)} alt={mat.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                <button onClick={e => {
            e.stopPropagation();
            onEdit(e, mat);
          }} className="bg-babyblossom/95 backdrop-blur hover:bg-babyblossom text-greycarmine p-2 rounded-xl shadow-sm transition-colors">
                  <Edit2 size={13} />
                </button>
                <button onClick={e => {
            e.stopPropagation();
            onDelete(e, mat._id);
          }} className="bg-babyblossom/95 backdrop-blur hover:bg-red-50 text-red-500 p-2 rounded-xl shadow-sm transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
            <div className="space-y-1 pt-3">
              {mat.look && <span className="text-[9px] font-bold tracking-widest text-creamypeach uppercase block">
                  {mat.look}
                </span>}
              <h4 className="font-bold text-xs uppercase tracking-wider text-greycarmine line-clamp-2 leading-snug group-hover:text-creamypeach transition-colors">
                {mat.title}
              </h4>
            </div>
          </div>)}
      </div>}
  </div>;
export default PaletteBody;

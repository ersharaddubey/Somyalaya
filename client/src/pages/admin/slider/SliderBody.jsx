import React from 'react';
import { mediaUrl } from '../../../utils/media';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const CATEGORY_META = {
  Living: {
    emoji: '🛋️',
    label: 'Living'
  },
  Organisation: {
    emoji: '🍳',
    label: 'Organisation'
  },
  Materiality: {
    emoji: '🪵',
    label: 'Materiality'
  },
  Details: {
    emoji: '💡',
    label: 'Details'
  }
};
const DESIGN_CATEGORIES = ['Living', 'Organisation', 'Materiality', 'Details'];
const SliderBody = ({
  items = [],
  onEdit,
  onDelete,
  onRefresh
}) => {
  const visibleItems = items.filter(i => DESIGN_CATEGORIES.includes(i.category));
  const groupedByCategory = {};
  visibleItems.forEach(item => {
    if (!groupedByCategory[item.category]) groupedByCategory[item.category] = [];
    groupedByCategory[item.category].push(item);
  });
  return <div className="space-y-6">
      {DESIGN_CATEGORIES.map(catName => {
      const catItems = groupedByCategory[catName] || [];
      const meta = CATEGORY_META[catName] || {
        emoji: '🏷️',
        label: catName
      };
      return <div key={catName} className="border rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm tracking-wider uppercase">
                {meta.emoji} {meta.label}
              </h3>
              <span className={`text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full ${catItems.length > 0 ? '  border ' : 'bg-surface '}`}>
                {catItems.length} item{catItems.length !== 1 ? 's' : ''}
              </span>
            </div>

            {catItems.length === 0 ? <div className="py-8 text-center border-2 border-dashed rounded-2xl">
                <p className="text-xs italic font-bold uppercase tracking-widest">No items deployed here</p>
              </div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {catItems.map(item => <div key={item._id} className="border rounded-2xl p-3 flex flex-col justify-between group hover:shadow-md transition-all">
                    <div>
                      <div className="h-32 bg-surface rounded-xl overflow-hidden mb-3">
                        <img loading="lazy" decoding="async" src={item.image ? mediaUrl(item.image) : 'https://via.placeholder.com/300x200?text=No+Image'} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onError={e => {
                  e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                }} />
                      </div>
                      <h5 className="font-bold text-sm leading-tight line-clamp-1">{item.title}</h5>
                      {(item.type || item.look) && <p className="text-[11px] mt-1 line-clamp-1">{item.type || item.look}</p>}
                    </div>
                    <div className="flex gap-2 mt-4 pt-3 border-t">
                      <button onClick={() => onEdit(item)} className="flex-1 text-[10px] font-bold border py-2 rounded-lg bg-surface transition-all uppercase tracking-wider">
                        ✏️ Edit
                      </button>
                      <button onClick={async () => {
                await onDelete(item._id);
                if (onRefresh) onRefresh();
              }} className="text-[10px] font-bold px-3 py-2 rounded-lg transition-all border border-transparent">
                        🗑️
                      </button>
                    </div>
                  </div>)}
              </div>}
          </div>;
    })}
    </div>;
};
export default SliderBody;

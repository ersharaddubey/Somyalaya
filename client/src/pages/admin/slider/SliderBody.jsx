import React from 'react';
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
      return <div key={catName} className="bg-babyblossom border border-onionwhite rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm text-greycarmine tracking-wider uppercase">
                {meta.emoji} {meta.label}
              </h3>
              <span className={`text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full ${catItems.length > 0 ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-onionwhite text-greycarmine'}`}>
                {catItems.length} item{catItems.length !== 1 ? 's' : ''}
              </span>
            </div>

            {catItems.length === 0 ? <div className="py-8 text-center border-2 border-dashed border-onionwhite rounded-2xl">
                <p className="text-xs text-greycarmine italic font-bold uppercase tracking-widest">No items deployed here</p>
              </div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {catItems.map(item => <div key={item._id} className="border border-onionwhite rounded-2xl p-3 bg-babyblossom/50 flex flex-col justify-between group hover:border-creamypeach hover:shadow-md transition-all">
                    <div>
                      <div className="h-32 bg-onionwhite rounded-xl overflow-hidden mb-3">
                        <img src={item.image ? `${BASE_URL}${item.image.startsWith('/') ? item.image : `/${item.image}`}` : 'https://via.placeholder.com/300x200?text=No+Image'} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onError={e => {
                  e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                }} />
                      </div>
                      <h5 className="font-bold text-sm text-obsidianplum leading-tight line-clamp-1">{item.title}</h5>
                      {(item.type || item.look) && <p className="text-[11px] text-creamypeach mt-1 line-clamp-1">{item.type || item.look}</p>}
                    </div>
                    <div className="flex gap-2 mt-4 pt-3 border-t border-onionwhite">
                      <button onClick={() => onEdit(item)} className="flex-1 text-[10px] font-bold text-greycarmine bg-babyblossom border border-onionwhite py-2 rounded-lg hover:bg-onionwhite hover:text-white transition-all uppercase tracking-wider">
                        ✏️ Edit
                      </button>
                      <button onClick={async () => {
                await onDelete(item._id);
                if (onRefresh) onRefresh();
              }} className="text-[10px] font-bold text-red-500 px-3 py-2 rounded-lg hover:bg-red-50 transition-all border border-transparent hover:border-red-100">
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

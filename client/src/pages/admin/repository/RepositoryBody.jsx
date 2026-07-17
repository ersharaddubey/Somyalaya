import React from 'react';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const RepositoryBody = ({
  items = [],
  isPaletteStaging,
  onAddNew,
  onEdit,
  onDelete
}) => {
  if (items.length === 0) {
    return <div className="border-2 border-dashed border-onionwhite rounded-3xl py-24 text-center bg-babyblossom">
        <div className="mx-auto w-20 h-20 bg-onionwhite rounded-2xl flex items-center justify-center text-4xl mb-6">
          {isPaletteStaging ? '🎨' : '📦'}
        </div>
        <h3 className="text-xl font-semibold text-greycarmine">No items yet</h3>
        <p className="text-greycarmine mt-2 max-w-sm mx-auto">
          {isPaletteStaging ? 'Start building your tactile material library' : 'This category is currently empty'}
        </p>
        <button onClick={onAddNew} className="mt-6 bg-onionwhite hover:bg-creamypeach text-white px-8 py-3.5 rounded-2xl text-sm font-bold uppercase tracking-widest transition-all">
          + Add First {isPaletteStaging ? 'Material' : 'Asset'}
        </button>
      </div>;
  }
  return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map(item => <div key={item._id} className="bg-babyblossom border border-onionwhite rounded-3xl overflow-hidden hover:shadow-xl transition-all group">
          <div className="h-56 bg-onionwhite overflow-hidden">
            <img src={item.image ? `${BASE_URL}${item.image.startsWith('/') ? item.image : `/${item.image}`}` : 'https://via.placeholder.com/600x400?text=No+Image'} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onError={e => {
          e.target.src = 'https://via.placeholder.com/600x400?text=No+Image';
        }} />
          </div>
          <div className="p-6">
            <h3 className="font-bold text-lg text-greycarmine">{item.title}</h3>
            {item.look && <p className="text-creamypeach text-sm mt-2 font-medium">{item.look}</p>}
            {item.description && <p className="text-greycarmine text-sm mt-3 line-clamp-3">{item.description}</p>}
            <div className="flex gap-3 mt-6 pt-4 border-t border-onionwhite">
              <button onClick={() => onEdit(item)} className="flex-1 bg-onionwhite hover:bg-onionwhite py-3 rounded-2xl text-xs font-bold uppercase tracking-widest">✏️ Edit</button>
              <button onClick={() => onDelete(item._id)} className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest">🗑️ Delete</button>
            </div>
          </div>
        </div>)}
    </div>;
};
export default RepositoryBody;

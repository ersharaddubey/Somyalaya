import React from 'react';
import { Edit3, Trash2, Loader2 } from 'lucide-react';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const getImageUrl = imgPath => {
  if (!imgPath) return '';
  if (imgPath.startsWith('http')) return imgPath;
  return `${BASE_URL}${imgPath.startsWith('/') ? imgPath : `/${imgPath}`}`;
};
const BlueprintBody = ({
  designs,
  loading,
  onAddNew,
  onEdit,
  onDelete
}) => {
  if (loading) {
    return <div className="bg-babyblossom rounded-2xl border border-onionwhite overflow-hidden shadow-sm">
        <div className="flex items-center justify-center py-20 gap-3 text-greycarmine">
          <Loader2 size={20} className="animate-spin" />
          <span className="text-sm">Loading blueprints...</span>
        </div>
      </div>;
  }
  if (designs.length === 0) {
    return <div className="bg-babyblossom rounded-2xl border border-onionwhite overflow-hidden shadow-sm">
        <div className="text-center py-20 text-greycarmine text-sm">
          Koi blueprint nahi mila.{' '}
          <span className="text-creamypeach cursor-pointer" onClick={onAddNew}>
            Pehla add karo →
          </span>
        </div>
      </div>;
  }
  return <div className="bg-babyblossom rounded-2xl border border-onionwhite overflow-hidden shadow-sm">
      <table className="w-full">
        <thead>
          <tr className="text-[10px] uppercase tracking-[0.2em] text-greycarmine border-b border-onionwhite bg-babyblossom">
            <th className="text-left px-6 py-4">Image</th>
            <th className="text-left px-6 py-4">Title</th>
            <th className="text-left px-6 py-4">Category</th>
            <th className="text-left px-6 py-4">Style</th>
            <th className="text-left px-6 py-4">Price</th>
            <th className="text-right px-6 py-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          {designs.map((item, idx) => <tr key={item._id} className={`border-b border-onionwhite hover:bg-babyblossom transition-colors ${idx === designs.length - 1 ? 'border-none' : ''}`}>
              <td className="px-6 py-4">
                {item.image ? <img src={getImageUrl(item.image)} alt={item.title} className="w-12 h-12 object-cover rounded-lg border border-onionwhite" /> : <div className="w-12 h-12 bg-onionwhite rounded-lg flex items-center justify-center text-greycarmine text-xs">
                    No img
                  </div>}
              </td>
              <td className="px-6 py-4 font-medium text-obsidianplum text-sm">{item.title}</td>
              <td className="px-6 py-4">
                <span className="bg-creamypeach text-creamypeach text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                  {item.category}
                </span>
              </td>
              <td className="px-6 py-4 text-greycarmine text-sm">{item.style || '—'}</td>
              <td className="px-6 py-4 text-greycarmine text-sm">
                {item.price ? `₹${Number(item.price).toLocaleString('en-IN')}` : '—'}
              </td>
              <td className="px-6 py-4">
                <div className="flex justify-end gap-2">
                  <button onClick={() => onEdit(item)} className="p-2 hover:bg-onionwhite rounded-lg transition-colors text-greycarmine hover:text-obsidianplum">
                    <Edit3 size={15} />
                  </button>
                  <button onClick={() => onDelete(item._id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors text-greycarmine hover:text-red-500">
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>)}
        </tbody>
      </table>
    </div>;
};
export default BlueprintBody;

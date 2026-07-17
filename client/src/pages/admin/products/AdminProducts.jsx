import React, { useState, useEffect, useRef } from 'react';
import { getAdminProductsApi, createProductApi, updateProductApi, deleteProductApi, bulkUpdateProductsApi } from '../../../api/productApi';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const getImageUrl = imgPath => {
  if (!imgPath) return '';
  if (imgPath.startsWith('http')) return imgPath;
  return `${BASE_URL}${imgPath.startsWith('/') ? imgPath : `/${imgPath}`}`;
};

const emptySizeRow = () => ({ size: '', price: '', discountPrice: '', stock: '' });
const emptyOptionRow = () => ({ name: '', price: '' });

const emptyForm = {
  name: '',
  category: '',
  description: '',
  isActive: true,
  isFeatured: false,
  style: '',
  room: '',
  construction: '',
  material: '',
  areaRug: false,
  weaving: '',
  texture: '',
  pileThickness: '',
  pricePerSqft: '',
  isHandmade: true,
  isSustainable: false,
  careInstructions: '',
  shippingDetails: '',
  additionalInfo: '',
  sizes: [emptySizeRow()],
  additionalOptions: []
};

// 🆕 Bulk update ke liye fields ki list (backend allowedFields se match honi chahiye)
const BULK_TOGGLE_FIELDS = ['isActive', 'isFeatured', 'areaRug', 'isHandmade', 'isSustainable'];

// 🆕 Kitne products ek baar me dikhe, "View More" per itne hi aur add honge
const PAGE_SIZE = 12;

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [removeImages, setRemoveImages] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [formError, setFormError] = useState('');

  // 🆕 Pagination state
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // 🆕 Bulk update states
  const [selectedIds, setSelectedIds] = useState([]);
  const [showBulkBar, setShowBulkBar] = useState(false);
  const [bulkMode, setBulkMode] = useState('field'); // 'field' | 'discount'
  const [bulkField, setBulkField] = useState('isActive');
  const [bulkValue, setBulkValue] = useState('true');
  const [bulkDiscount, setBulkDiscount] = useState('');
  const [bulkSaving, setBulkSaving] = useState(false);

  const formRef = useRef(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await getAdminProductsApi(search ? { search } : {});
      setProducts(data.data || []);
    } catch (err) {
      console.error('Fetch products error:', err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
      setVisibleCount(PAGE_SIZE); // 🆕 naye search per pagination reset
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // 🆕 Jab edit/add form khule to us tak smoothly scroll ho jaye
  useEffect(() => {
    if (showModal && formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showModal, editId]);

  const resetForm = () => {
    setFormData(emptyForm);
    setImageFiles([]);
    setImagePreviews([]);
    setExistingImages([]);
    setRemoveImages([]);
    setFormError('');
  };

  const handleAddNew = () => {
    resetForm();
    setIsEditing(false);
    setEditId(null);
    setShowModal(true);
  };

  const handleEdit = item => {
    setFormData({
      name: item.name || '',
      category: item.category || '',
      description: item.description || '',
      isActive: item.isActive ?? true,
      isFeatured: item.isFeatured ?? false,
      style: item.style || '',
      room: Array.isArray(item.room) ? item.room.join(', ') : item.room || '',
      construction: item.construction || '',
      material: item.material || '',
      areaRug: item.areaRug || false,
      weaving: item.weaving || '',
      texture: item.texture || '',
      pileThickness: item.pileThickness || '',
      pricePerSqft: item.pricePerSqft ?? '',
      isHandmade: item.isHandmade !== undefined ? item.isHandmade : true,
      isSustainable: item.isSustainable || false,
      careInstructions: item.careInstructions || '',
      shippingDetails: item.shippingDetails || '',
      additionalInfo: item.additionalInfo || '',
      sizes: item.sizes?.length
        ? item.sizes.map(s => ({
            size: s.size || '',
            price: s.price ?? '',
            discountPrice: s.discountPrice ?? '',
            stock: s.stock ?? ''
          }))
        : [emptySizeRow()],
      additionalOptions: item.additionalOptions?.length
        ? item.additionalOptions.map(o => ({ name: o.name || '', price: o.price ?? '' }))
        : []
    });
    setImageFiles([]);
    setImagePreviews([]);
    setExistingImages(item.images || []);
    setRemoveImages([]);
    setFormError('');
    setIsEditing(true);
    setEditId(item._id);
    setShowModal(true);
  };

  const handleImageChange = e => {
    const files = Array.from(e.target.files || []);
    setImageFiles(prev => [...prev, ...files]);
    setImagePreviews(prev => [...prev, ...files.map(f => URL.createObjectURL(f))]);
  };

  const toggleRemoveExisting = img => {
    setRemoveImages(prev => (prev.includes(img) ? prev.filter(i => i !== img) : [...prev, img]));
  };

  const handleChange = e => {
    const { name, type, checked, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  // ---- Sizes rows ----
  const updateSizeRow = (idx, field, value) => {
    setFormData(prev => {
      const sizes = [...prev.sizes];
      sizes[idx] = { ...sizes[idx], [field]: value };
      return { ...prev, sizes };
    });
  };
  const addSizeRow = () => setFormData(prev => ({ ...prev, sizes: [...prev.sizes, emptySizeRow()] }));
  const removeSizeRow = idx =>
    setFormData(prev => ({ ...prev, sizes: prev.sizes.filter((_, i) => i !== idx) }));

  // ---- Additional options rows ----
  const updateOptionRow = (idx, field, value) => {
    setFormData(prev => {
      const additionalOptions = [...prev.additionalOptions];
      additionalOptions[idx] = { ...additionalOptions[idx], [field]: value };
      return { ...prev, additionalOptions };
    });
  };
  const addOptionRow = () => setFormData(prev => ({ ...prev, additionalOptions: [...prev.additionalOptions, emptyOptionRow()] }));
  const removeOptionRow = idx =>
    setFormData(prev => ({ ...prev, additionalOptions: prev.additionalOptions.filter((_, i) => i !== idx) }));

  // 🌟 Updated Form Submit Logic to safely encode payload data
  const handleSubmit = async () => {
    setFormError('');
    const cleanedSizes = formData.sizes.filter(s => s.size?.trim() && s.price !== '');
    if (!formData.name || cleanedSizes.length === 0) {
      alert('⚠️ VALIDATION FAILED: Name aur kam se kam ek Size + Price zaroori hai!');
      setFormError('Name aur kam se kam ek Size + Price zaroori hai!');
      return;
    }

    setSaving(true);
    try {
      const data = new FormData();

      Object.entries(formData).forEach(([k, v]) => {
        if (k === 'sizes') {
          data.append('sizes', JSON.stringify(cleanedSizes));
        } else if (k === 'additionalOptions') {
          const cleanedOptions = formData.additionalOptions.filter(o => o.name?.trim() && o.price !== '');
          data.append('additionalOptions', JSON.stringify(cleanedOptions));
        } else if (k === 'room') {
          // 'room' स्ट्रिंग को कॉमा से एरे में क्लीन करके भेजें ताकि सर्वर पर एरर न आए
          const roomsArray = typeof v === 'string'
            ? v.split(',').map(r => r.trim()).filter(Boolean)
            : v;
          data.append('room', JSON.stringify(roomsArray));
        } else if (typeof v === 'boolean') {
          data.append(k, v ? 'true' : 'false');
        } else {
          data.append(k, v !== undefined && v !== null ? String(v).trim() : '');
        }
      });

      imageFiles.forEach(file => data.append('images', file));
      removeImages.forEach(img => data.append('removeImages', img));

      if (isEditing) {
        await updateProductApi(editId, data);
      } else {
        await createProductApi(data);
      }

      alert('✅ SUCCESS! Product save ho gaya.');
      setShowModal(false);
      resetForm();
      fetchProducts();
    } catch (err) {
      console.error('Save error:', err);
      const status = err.response?.status;
      const msg = err.response?.data?.message || err.message;
      alert(`❌ FAILED\nStatus: ${status || 'no response / network error'}\nMessage: ${msg}`);
      setFormError(msg || '❌ Save nahi hua');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async id => {
    if (!window.confirm('Ye product delete karna chahte ho?')) return;
    try {
      await deleteProductApi(id);
      fetchProducts();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  // 🆕 Bulk selection helpers (sirf currently visible products per kaam karte hain)
  const toggleSelect = id => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };
  const toggleSelectAll = () => {
    const idsOnScreen = visibleProducts.map(p => p._id);
    const allSelected = idsOnScreen.length > 0 && idsOnScreen.every(id => selectedIds.includes(id));
    setSelectedIds(prev =>
      allSelected
        ? prev.filter(id => !idsOnScreen.includes(id))
        : [...new Set([...prev, ...idsOnScreen])]
    );
  };

  const handleBulkApply = async () => {
    if (selectedIds.length === 0) return alert('Pehle products select karo');

    setBulkSaving(true);
    try {
      const payload = { productIds: selectedIds };

      if (bulkMode === 'discount') {
        if (bulkDiscount === '') {
          alert('Discount % daalo');
          setBulkSaving(false);
          return;
        }
        payload.discountPercent = Number(bulkDiscount);
      } else {
        payload.field = bulkField;
        payload.value = BULK_TOGGLE_FIELDS.includes(bulkField) ? bulkValue === 'true' : bulkValue;
      }

      const { data } = await bulkUpdateProductsApi(payload);
      alert(`✅ ${data.modifiedCount} products updated`);
      setSelectedIds([]);
      setShowBulkBar(false);
      setBulkDiscount('');
      fetchProducts();
    } catch (err) {
      console.error('Bulk update error:', err);
      alert('❌ Bulk update failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setBulkSaving(false);
    }
  };

  const inputCls = "w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/5 text-white placeholder-white/20 text-sm outline-none focus:bg-white/[0.07] transition-all";
  const labelCls = "text-[10px] font-black uppercase tracking-wider text-white/60 mb-1.5 block";

  // 🆕 Sirf visibleCount tak ke products dikhao, baaki "View More" per aayenge
  const visibleProducts = products.slice(0, visibleCount);
  const hasMore = visibleCount < products.length;

  // 🆕 Add/Edit form ab ek function hai — ise grid ke andar, jahan zaroorat ho wahan render karte hain
  // (edit ke case me us product card ke turant neeche, add ke case me sabse upar)
  const renderForm = () => (
    <div ref={formRef} className="mb-8 sm:col-span-2 lg:col-span-3">
      <div className="bg-[#121212] border border-white/10 rounded-3xl w-full p-6 md:p-8 shadow-xl relative block text-left">

        <div className="border-b border-white/5 pb-4 mb-6">
          <h2 className="text-xl font-black uppercase tracking-wider text-white">
            {isEditing ? 'Edit Product Details' : '🆕 Add New Product'}
          </h2>
        </div>

        {formError && (
          <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold px-4 py-3 rounded-xl">
            {formError}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div className="sm:col-span-2">
            <label className={labelCls}>Product Name *</label>
            <input name="name" value={formData.name} onChange={handleChange} placeholder="Enter product name" className={inputCls} />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Category</label>
            <input name="category" value={formData.category} onChange={handleChange} placeholder="e.g. Premium Rugs, Sofa" className={inputCls} />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Product Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Provide details..." rows={3} className={`${inputCls} resize-none`} />
          </div>
        </div>

        {/* SIZES & PRICING */}
        <div className="mb-6 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
          <div className="flex justify-between items-center mb-3">
            <label className={labelCls}>Sizes & Pricing *</label>
            <button type="button" onClick={addSizeRow} className="text-[10px] font-black uppercase text-white/70 hover:text-white">+ Add Size</button>
          </div>
          <div className="space-y-2">
            {formData.sizes.map((s, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2 items-center">
                <input placeholder="Size e.g. 4x6ft" value={s.size} onChange={e => updateSizeRow(i, 'size', e.target.value)} className={inputCls} />
                <input type="number" placeholder="Price" value={s.price} onChange={e => updateSizeRow(i, 'price', e.target.value)} className={inputCls} />
                <input type="number" placeholder="Discount Price" value={s.discountPrice} onChange={e => updateSizeRow(i, 'discountPrice', e.target.value)} className={inputCls} />
                <input type="number" placeholder="Stock" value={s.stock} onChange={e => updateSizeRow(i, 'stock', e.target.value)} className={inputCls} />
                <button type="button" onClick={() => removeSizeRow(i)} className="text-red-400 text-xs font-black px-2">✕</button>
              </div>
            ))}
          </div>
        </div>

        {/* ADDITIONAL OPTIONS */}
        <div className="mb-6 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
          <div className="flex justify-between items-center mb-3">
            <label className={labelCls}>Additional Options (add-ons)</label>
            <button type="button" onClick={addOptionRow} className="text-[10px] font-black uppercase text-white/70 hover:text-white">+ Add Option</button>
          </div>
          <div className="space-y-2">
            {formData.additionalOptions.map((o, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
                <input placeholder="e.g. Stain Resistant Coating" value={o.name} onChange={e => updateOptionRow(i, 'name', e.target.value)} className={inputCls} />
                <input type="number" placeholder="Extra Price" value={o.price} onChange={e => updateOptionRow(i, 'price', e.target.value)} className={inputCls} />
                <button type="button" onClick={() => removeOptionRow(i)} className="text-red-400 text-xs font-black px-2">✕</button>
              </div>
            ))}
            {formData.additionalOptions.length === 0 && <p className="text-[10px] text-white/30">Koi add-on nahi hai.</p>}
          </div>
        </div>

        {/* Filters / attributes */}
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div>
            <label className={labelCls}>Style</label>
            <input name="style" value={formData.style} onChange={handleChange} placeholder="Modern, Bohemian, Vintage" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Construction</label>
            <input name="construction" value={formData.construction} onChange={handleChange} placeholder="Hand-Knotted, Machine-Made" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Material</label>
            <input name="material" value={formData.material} onChange={handleChange} placeholder="Wool, Jute, Cotton" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Weaving (spec label)</label>
            <input name="weaving" value={formData.weaving} onChange={handleChange} placeholder="Hand Knotted / Hand Tufted" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Texture</label>
            <input name="texture" value={formData.texture} onChange={handleChange} placeholder="Soft" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Pile Thickness</label>
            <input name="pileThickness" value={formData.pileThickness} onChange={handleChange} placeholder="10/12mm" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Price / Sqft (₹)</label>
            <input type="number" name="pricePerSqft" value={formData.pricePerSqft} onChange={handleChange} placeholder="0" className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Rooms (Comma-separated values)</label>
            <input name="room" value={formData.room} onChange={handleChange} placeholder="Living Room, Bedroom, Dining Room" className={inputCls} />
          </div>
        </div>

        {/* Description sections */}
        <div className="grid gap-4 mb-6">
          <div>
            <label className={labelCls}>Rug Care & Maintenance</label>
            <textarea name="careInstructions" value={formData.careInstructions} onChange={handleChange} rows={2} className={`${inputCls} resize-none`} />
          </div>
          <div>
            <label className={labelCls}>Shipping Details</label>
            <textarea name="shippingDetails" value={formData.shippingDetails} onChange={handleChange} rows={2} className={`${inputCls} resize-none`} />
          </div>
          <div>
            <label className={labelCls}>Additional Info</label>
            <textarea name="additionalInfo" value={formData.additionalInfo} onChange={handleChange} rows={2} className={`${inputCls} resize-none`} />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 mb-6 bg-white/[0.02] p-3 rounded-xl border border-white/5">
          <label className="flex items-center gap-2.5 text-xs font-black uppercase tracking-wider text-white cursor-pointer select-none">
            <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} className="w-4 h-4 rounded accent-white cursor-pointer" />
            Active on Store
          </label>
          <label className="flex items-center gap-2.5 text-xs font-black uppercase tracking-wider text-white cursor-pointer select-none">
            <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleChange} className="w-4 h-4 rounded accent-white cursor-pointer" />
            Featured Catalog
          </label>
          <label className="flex items-center gap-2.5 text-xs font-black uppercase tracking-wider text-white cursor-pointer select-none">
            <input type="checkbox" name="areaRug" checked={formData.areaRug} onChange={handleChange} className="w-4 h-4 rounded accent-white cursor-pointer" />
            Is Area Rug Category
          </label>
          <label className="flex items-center gap-2.5 text-xs font-black uppercase tracking-wider text-white cursor-pointer select-none">
            <input type="checkbox" name="isHandmade" checked={formData.isHandmade} onChange={handleChange} className="w-4 h-4 rounded accent-white cursor-pointer" />
            Handmade
          </label>
          <label className="flex items-center gap-2.5 text-xs font-black uppercase tracking-wider text-white cursor-pointer select-none">
            <input type="checkbox" name="isSustainable" checked={formData.isSustainable} onChange={handleChange} className="w-4 h-4 rounded accent-white cursor-pointer" />
            Sustainable
          </label>
        </div>

        {existingImages.length > 0 && (
          <div className="mb-4 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
            <p className="text-[10px] font-black uppercase tracking-wider text-white/40 mb-2">Current Assets (Click to delete)</p>
            <div className="flex gap-2.5 flex-wrap">
              {existingImages.map(img => (
                <button key={img} role="button" type="button" onClick={() => toggleRemoveExisting(img)} className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${removeImages.includes(img) ? 'border-red-500 opacity-40 scale-95' : 'border-white/10'}`}>
                  <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover" />
                  {removeImages.includes(img) && <div className="absolute inset-0 bg-red-600/40 flex items-center justify-center text-white font-black text-sm">❌</div>}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mb-6 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
          <label className="text-[10px] font-black uppercase tracking-wider text-white/40 mb-2 block">Upload Assets</label>
          <input type="file" accept="image/*" multiple onChange={handleImageChange} className="text-xs text-white/60 block w-full file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-white file:text-black file:cursor-pointer transition-all" />
          {imagePreviews.length > 0 && (
            <div className="flex gap-2.5 flex-wrap mt-3 pt-3 border-t border-white/5">
              {imagePreviews.map((src, i) => (
                <img key={i} src={src} alt="" className="w-16 h-16 rounded-xl object-cover border border-white/10" />
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-4 border-t border-white/5">
          <button role="button" type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white border border-white/5 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-white/10 transition-colors">
            Cancel
          </button>
          <button role="button" type="button" disabled={saving} onClick={handleSubmit} className="flex-1 bg-white text-black px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest disabled:opacity-50 transition-opacity shadow-lg">
            {saving ? 'Saving...' : isEditing ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-babyblossom p-6 md:p-10 text-white">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <p className="text-[10px] text-greycarmine font-black uppercase tracking-[0.3em] mb-1">Decor Store</p>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white">Products ({products.length})</h1>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products..."
            className="flex-1 sm:w-56 px-4 py-2.5 rounded-xl bg-onionwhite/10 border border-white/10 text-white placeholder-white/40 text-sm outline-none shadow-sm focus:border-white/30 transition-all"
          />
          <button role="button" onClick={() => (showModal ? setShowModal(false) : handleAddNew())} className="bg-white hover:bg-white/90 text-black px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest whitespace-nowrap transition-all shadow-md active:scale-95">
            {showModal ? '✕ Cancel' : '+ Add Product'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-white"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24 border border-white/5 bg-white/[0.02] rounded-3xl backdrop-blur-md shadow-inner">
          <p className="text-5xl mb-4 opacity-70">🛋️</p>
          <p className="text-white/70 font-bold uppercase tracking-wider text-xs mb-4">Koi product nahi hai.</p>
          <button role="button" onClick={handleAddNew} className="bg-white text-black px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-white/90 transition-all">
            + Add First Product
          </button>
        </div>
      ) : (
        <>
          {/* 🆕 Bulk select bar */}
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <label className="flex items-center gap-2 text-xs font-bold text-white/70 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={visibleProducts.length > 0 && visibleProducts.every(p => selectedIds.includes(p._id))}
                onChange={toggleSelectAll}
                className="w-4 h-4 accent-white rounded"
              />
              Select All (this page) {selectedIds.length > 0 && `(${selectedIds.length} selected)`}
            </label>
            {selectedIds.length > 0 && (
              <>
                <button
                  onClick={() => setShowBulkBar(v => !v)}
                  className="bg-white text-black px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest"
                >
                  Bulk Update ({selectedIds.length})
                </button>
                <button
                  onClick={() => setSelectedIds([])}
                  className="text-white/40 hover:text-white/70 text-[10px] font-black uppercase tracking-widest"
                >
                  Clear Selection
                </button>
              </>
            )}
          </div>

          {/* 🆕 Bulk update panel */}
          {showBulkBar && (
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 mb-6 flex flex-wrap items-center gap-3">
              <select
                value={bulkMode}
                onChange={e => setBulkMode(e.target.value)}
                className="px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white text-xs outline-none"
              >
                <option value="field">Field Update</option>
                <option value="discount">Discount %</option>
              </select>

              {bulkMode === 'field' ? (
                <>
                  <select
                    value={bulkField}
                    onChange={e => {
                      const f = e.target.value;
                      setBulkField(f);
                      setBulkValue(BULK_TOGGLE_FIELDS.includes(f) ? 'true' : '');
                    }}
                    className="px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white text-xs outline-none"
                  >
                    <optgroup label="Toggle (true/false)">
                      <option value="isActive">Active on Store</option>
                      <option value="isFeatured">Featured Catalog</option>
                      <option value="areaRug">Is Area Rug Category</option>
                      <option value="isHandmade">Handmade</option>
                      <option value="isSustainable">Sustainable</option>
                    </optgroup>
                    <optgroup label="Text / Value">
                      <option value="category">Category</option>
                      <option value="style">Style</option>
                      <option value="construction">Construction</option>
                      <option value="material">Material</option>
                      <option value="weaving">Weaving</option>
                      <option value="texture">Texture</option>
                      <option value="pileThickness">Pile Thickness</option>
                      <option value="pricePerSqft">Price / Sqft</option>
                      <option value="room">Rooms (comma-separated)</option>
                      <option value="careInstructions">Rug Care & Maintenance</option>
                      <option value="shippingDetails">Shipping Details</option>
                      <option value="additionalInfo">Additional Info</option>
                    </optgroup>
                  </select>

                  {BULK_TOGGLE_FIELDS.includes(bulkField) ? (
                    <select
                      value={bulkValue}
                      onChange={e => setBulkValue(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white text-xs outline-none"
                    >
                      <option value="true">True</option>
                      <option value="false">False</option>
                    </select>
                  ) : (
                    <input
                      value={bulkValue}
                      onChange={e => setBulkValue(e.target.value)}
                      placeholder="New value"
                      className="px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white text-xs outline-none w-48"
                    />
                  )}
                </>
              ) : (
                <input
                  type="number"
                  value={bulkDiscount}
                  onChange={e => setBulkDiscount(e.target.value)}
                  placeholder="Discount % e.g. 10"
                  min="0"
                  max="100"
                  className="px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white text-xs outline-none w-40"
                />
              )}

              <button
                onClick={handleBulkApply}
                disabled={bulkSaving}
                className="bg-white text-black px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest disabled:opacity-50"
              >
                {bulkSaving ? 'Applying...' : `Apply to ${selectedIds.length}`}
              </button>
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* 🆕 "Add New" form top per, poori width leke (col-span-full) */}
            {showModal && !isEditing && renderForm()}

            {visibleProducts.map(item => {
              const cheapest = item.startingPrice ?? item.sizes?.[0]?.price ?? 0;
              return (
                <React.Fragment key={item._id}>
                  <div className="bg-white/[0.03] rounded-2xl overflow-hidden border border-white/5 shadow-xl hover:border-white/10 transition-all group">
                    <div className="aspect-square w-full bg-white/[0.02] overflow-hidden relative">
                      {/* 🆕 Bulk select checkbox on card */}
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item._id)}
                        onChange={() => toggleSelect(item._id)}
                        onClick={e => e.stopPropagation()}
                        className="absolute top-2 left-2 z-10 w-5 h-5 accent-white rounded cursor-pointer"
                      />
                      {item.images?.[0] ? (
                        <img src={getImageUrl(item.images[0])} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">🖼️</div>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-[9px] font-black uppercase tracking-widest text-greycarmine">{item.category || 'General'}</p>
                        {!item.isActive && <span className="text-[9px] font-black uppercase text-red-400">Inactive</span>}
                      </div>
                      <h3 className="text-sm font-bold text-white line-clamp-1 mb-1"><span className="select-all">{item.name}</span></h3>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white font-black text-sm">From ₹{cheapest?.toLocaleString('en-IN')}</span>
                      </div>
                      <p className="text-[10px] text-white/50 font-bold uppercase mb-3">{item.sizes?.length || 0} size variant(s)</p>
                      <div className="flex gap-2">
                        <button role="button" onClick={() => handleEdit(item)} className="flex-1 bg-white/5 hover:bg-white/10 text-white px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all">
                          Edit
                        </button>
                        <button role="button" onClick={() => handleDelete(item._id)} className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all">
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 🆕 Isi item ka edit form ho to card ke turant neeche (agli line/row) khulega */}
                  {showModal && isEditing && editId === item._id && renderForm()}
                </React.Fragment>
              );
            })}
          </div>

          {/* 🆕 View More button — agle 12 products load karega */}
          {hasMore && (
            <div className="flex justify-center mt-8">
              <button
                onClick={() => setVisibleCount(v => v + PAGE_SIZE)}
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all"
              >
                View More ({products.length - visibleCount} left)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
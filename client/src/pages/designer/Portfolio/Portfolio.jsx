import React, { useEffect, useState, useRef } from 'react';
import { CATEGORIES_DATA, EMPTY_FORM, parseServices } from './portfolioData';
import PortfolioForm from './PortfolioForm';
import PortfolioCard from './PortfolioCard';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export default function Portfolio() {
  const [portfolio, setPortfolio] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({
    text: '',
    type: ''
  });
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [lightbox, setLightbox] = useState({
    open: false,
    images: [],
    index: 0
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [existingGallery, setExistingGallery] = useState([]);
  const [expandedFaqs, setExpandedFaqs] = useState({});
  const [galleryUrls, setGalleryUrls] = useState([]);
  const token = localStorage.getItem('token');
  const formRef = useRef(null);
  useEffect(() => {
    fetchPortfolio();
  }, []);
  const showMsg = (text, type = 'success') => {
    setMsg({
      text,
      type
    });
    setTimeout(() => setMsg({
      text: '',
      type: ''
    }), 3000);
  };
  const imgSrc = url => {
    if (!url) return '';
    return url.startsWith('http') ? url : `${BASE}${url}`;
  };
  const fetchPortfolio = async () => {
    try {
      const res = await fetch(`${BASE}/api/designer/portfolio`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const d = await res.json();
      if (Array.isArray(d)) setPortfolio(d);else if (Array.isArray(d.portfolio)) setPortfolio(d.portfolio);else setPortfolio([]);
    } catch (err) {
      console.error('Fetch portfolio error:', err);
    } finally {
      setLoading(false);
    }
  };
  const handleServiceChange = serviceName => {
    setForm(prev => {
      const exists = prev.services.includes(serviceName);
      return {
        ...prev,
        services: exists ? prev.services.filter(s => s !== serviceName) : [...prev.services, serviceName]
      };
    });
  };
  const addFaq = () => setForm(prev => ({
    ...prev,
    faqs: [...prev.faqs, {
      question: '',
      answer: ''
    }]
  }));
  const removeFaq = idx => setForm(prev => ({
    ...prev,
    faqs: prev.faqs.filter((_, i) => i !== idx)
  }));
  const updateFaq = (idx, field, value) => setForm(prev => {
    const updated = [...prev.faqs];
    updated[idx] = {
      ...updated[idx],
      [field]: value
    };
    return {
      ...prev,
      faqs: updated
    };
  });
  const toggleFaqExpand = (itemId, idx) => setExpandedFaqs(prev => ({
    ...prev,
    [`${itemId}-${idx}`]: !prev[`${itemId}-${idx}`]
  }));
  const handleGalleryUploadSuccess = ({
    files
  }) => {
    const urls = files.map(f => f.secure_url || f.url).filter(Boolean);
    setGalleryUrls(prev => [...prev, ...urls]);
    showMsg(`${files.length} image${files.length > 1 ? 's' : ''} uploaded successfully ✅`);
  };
  const removeExistingGalleryImage = url => setExistingGallery(prev => prev.filter(u => u !== url));
  const removeNewGalleryImage = url => setGalleryUrls(prev => prev.filter(u => u !== url));
  const handleEditClick = item => {
    setIsEditing(true);
    setEditingId(item._id);
    setForm({
      category: item.category || '',
      subCategory: item.subCategory || '',
      services: parseServices(item.services),
      description: item.description || '',
      isFeatured: item.isFeatured || false,
      faqs: Array.isArray(item.faqs) ? item.faqs : []
    });
    setExistingGallery(Array.isArray(item.galleryUrls) ? item.galleryUrls : []);
    setGalleryUrls([]);
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    }), 100);
  };
  const handleCancel = () => {
    setForm(EMPTY_FORM);
    setGalleryUrls([]);
    setExistingGallery([]);
    setIsEditing(false);
    setEditingId(null);
    setShowForm(false);
  };
  const handleSavePortfolio = async () => {
    if (!form.category || !form.subCategory) {
      showMsg('Main Category aur Sub-Category required hai ⚠️', 'error');
      return;
    }
    const allGalleryUrls = [...existingGallery, ...galleryUrls];
    setSaving(true);
    try {
      const payload = {
        title: form.subCategory || form.category,
        category: form.category,
        subCategory: form.subCategory,
        services: form.services.join(', '),
        description: form.description,
        isFeatured: form.isFeatured,
        faqs: form.faqs.filter(f => f.question && f.answer),
        galleryUrls: allGalleryUrls
      };
      const url = isEditing ? `${BASE}/api/designer/portfolio/${editingId}` : `${BASE}/api/designer/portfolio`;
      const method = isEditing ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const d = await res.json();
      if (res.ok) {
        setPortfolio(Array.isArray(d) ? d : d.portfolio || []);
        handleCancel();
        showMsg(isEditing ? 'Project updated! ✅' : 'Project saved! ✅');
      } else {
        showMsg(d.message || 'Error saving project', 'error');
      }
    } catch (err) {
      console.error('Save error:', err);
      showMsg('Network error while saving', 'error');
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async itemId => {
    if (!window.confirm('Is project ko delete karna hai?')) return;
    try {
      const res = await fetch(`${BASE}/api/designer/portfolio/${itemId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const d = await res.json();
        setPortfolio(Array.isArray(d) ? d : d.portfolio || []);
        showMsg('Project deleted ✅');
      }
    } catch {
      showMsg('Error deleting project', 'error');
    }
  };
  const openLightbox = (images, index) => setLightbox({
    open: true,
    images,
    index
  });
  const closeLightbox = () => setLightbox({
    open: false,
    images: [],
    index: 0
  });
  const prevImage = () => setLightbox(lb => ({
    ...lb,
    index: (lb.index - 1 + lb.images.length) % lb.images.length
  }));
  const nextImage = () => setLightbox(lb => ({
    ...lb,
    index: (lb.index + 1) % lb.images.length
  }));
  const filteredPortfolio = galleryFilter === 'All' ? portfolio : portfolio.filter(item => item.category === galleryFilter);
  if (loading) return <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-obsidianplum" />
    </div>;
  return <div className="max-w-5xl mx-auto pb-20 px-4" ref={formRef}>
      
      
      {lightbox.open && <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={closeLightbox}>
          <button onClick={closeLightbox} className="absolute top-4 right-4 text-white text-2xl font-bold bg-babyblossom/10 hover:bg-babyblossom/20 rounded-full w-10 h-10 flex items-center justify-center">✕</button>
          {lightbox.images.length > 1 && <>
              <button onClick={e => {
          e.stopPropagation();
          prevImage();
        }} className="absolute left-4 text-white text-2xl bg-babyblossom/10 hover:bg-babyblossom/20 rounded-full w-10 h-10 flex items-center justify-center">‹</button>
              <button onClick={e => {
          e.stopPropagation();
          nextImage();
        }} className="absolute right-4 text-white text-2xl bg-babyblossom/10 hover:bg-babyblossom/20 rounded-full w-10 h-10 flex items-center justify-center">›</button>
            </>}
          <img src={imgSrc(lightbox.images[lightbox.index])} alt="Preview" className="max-h-[85vh] max-w-[90vw] object-contain rounded-xl shadow-2xl" onClick={e => e.stopPropagation()} />
        </div>}

      
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl text-obsidianplum font-medium">My Portfolio & Studio Gallery</h2>
          <p className="text-sm text-greycarmine mt-1">{portfolio.length} projects uploaded</p>
        </div>
        <button onClick={() => showForm ? handleCancel() : setShowForm(true)} className="px-5 py-2.5 bg-obsidianplum text-white rounded-xl text-sm hover:bg-onionwhite transition">
          {showForm ? '✕ Close Form' : '+ Add Project'}
        </button>
      </div>

      {msg.text && <div className={`mb-4 p-3 rounded-xl text-white text-sm font-medium shadow-sm ${msg.type === 'error' ? 'bg-red-600' : 'bg-obsidianplum'}`}>
          {msg.text}
        </div>}

      
      {showForm && <PortfolioForm form={form} setForm={setForm} isEditing={isEditing} existingGallery={existingGallery} removeExistingGalleryImage={removeExistingGalleryImage} galleryUrls={galleryUrls} removeNewGalleryImage={removeNewGalleryImage} handleGalleryUploadSuccess={handleGalleryUploadSuccess} handleServiceChange={handleServiceChange} addFaq={addFaq} removeFaq={removeFaq} updateFaq={updateFaq} handleSavePortfolio={handleSavePortfolio} handleCancel={handleCancel} saving={saving} showMsg={showMsg} imgSrc={imgSrc} />}

      
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 border-b border-onionwhite">
        {['All', ...Object.keys(CATEGORIES_DATA)].map(cat => {
        const count = cat === 'All' ? portfolio.length : portfolio.filter(item => item.category === cat).length;
        if (cat !== 'All' && count === 0) return null;
        return <button key={cat} onClick={() => setGalleryFilter(cat)} className={`px-4 py-2 text-xs font-medium rounded-full transition whitespace-nowrap ${galleryFilter === cat ? 'bg-obsidianplum text-white' : 'bg-babyblossom border text-greycarmine hover:bg-babyblossom'}`}>
              {cat} ({count})
            </button>;
      })}
      </div>

      
      {filteredPortfolio.length === 0 ? <div className="bg-babyblossom rounded-2xl p-12 text-center border border-onionwhite">
          <p className="text-greycarmine text-lg">Koi project nahi mila</p>
        </div> : <div className="space-y-8">
          {filteredPortfolio.map(item => <PortfolioCard key={item._id} item={item} handleEditClick={handleEditClick} handleDelete={handleDelete} openLightbox={openLightbox} expandedFaqs={expandedFaqs} toggleFaqExpand={toggleFaqExpand} imgSrc={imgSrc} />)}
        </div>}
    </div>;
}

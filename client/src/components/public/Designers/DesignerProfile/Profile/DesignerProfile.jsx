import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';

import ShareModal from './ShareModal';
import DesignerHeader from './DesignerHeader';
import Sidebar from './Sidebar';
import ProjectFeed from './ProjectFeed';
import ToastNotification from './ToastNotification';
import DesignerBannerTiles from './DesignerBannerTiles'; // 👈 Naya component import kiya
import { imgSrc } from './helpers';
import Navbar from '../../../../components/common/Navbar';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const normalizeSocials = (socials) => {
  if (!socials) return {};
  if (socials instanceof Map) return Object.fromEntries(socials);
  if (typeof socials === 'object') {
    try {
      return Object.fromEntries(Object.entries(socials));
    } catch {
      return {};
    }
  }
  return {};
};

export default function DesignerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [designer, setDesigner]     = useState(null);
  const [loading, setLoading]       = useState(true);
  const [likes, setLikes]           = useState({});
  const [shareToast, setShareToast] = useState(null);

  const [activeTestimonialBox, setActiveTestimonialBox] = useState(null);
  const [customTestimonials, setCustomTestimonials]     = useState({});

  const [selectedCategory, setSelectedCategory]       = useState('All');
  const [availableCategories, setAvailableCategories] = useState([]);

  const [shareModal, setShareModal] = useState({ isOpen: false, url: '', title: '' });

  // ================= FETCH =================
  useEffect(() => {
    fetch(`${API_BASE}/api/public/designers/${id}`)
      .then(r => r.json())
      .then(d => {
        const normalized = { ...d, socials: normalizeSocials(d.socials) };
        setDesigner(normalized);
        setLoading(false);

        if (d?.portfolio) {
          const initialLikes = {};
          d.portfolio.forEach((_, idx) => {
            initialLikes[idx] = {
              count: Math.floor(Math.random() * 45) + 12,
              liked: false
            };
          });
          setLikes(initialLikes);

          const cats = [...new Set(
            d.portfolio.map(item => item.category).filter(Boolean)
          )];
          setAvailableCategories(['All', ...cats]);
        }
      })
      .catch(err => {
        console.error('Error loading designer profile:', err);
        setLoading(false);
      });
  }, [id]);

  // ================= LIKE =================
  const handleLikeToggle = (idx) => {
    setLikes(prev => {
      const cur = prev[idx] || { count: 0, liked: false };
      return { ...prev, [idx]: { count: cur.liked ? cur.count - 1 : cur.count + 1, liked: !cur.liked } };
    });
  };

  // ================= SHARE =================
  const handleShareProfile = () =>
    setShareModal({ isOpen: true, url: window.location.href, title: designer?.name || 'Designer Profile' });

  const handleShareProject = (idx) =>
    setShareModal({
      isOpen: true,
      url: `${window.location.origin}${window.location.pathname}?project=${idx}`,
      title: designer?.portfolio?.[idx]?.title || 'Project'
    });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareModal.url);
      setShareModal(prev => ({ ...prev, isOpen: false }));
      setShareToast('Link copied to clipboard!');
      setTimeout(() => setShareToast(null), 2500);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  // ================= TESTIMONIAL =================
  const handleAddTestimonial = (projectIdx, data) => {
    if (!data?.text?.trim()) return;
    setCustomTestimonials(prev => ({
      ...prev,
      [projectIdx]: [
        ...(prev[projectIdx] || []),
        { text: data.text.trim(), clientName: data.clientName?.trim() || 'Anonymous Client' }
      ]
    }));
    setActiveTestimonialBox(null);
    setShareToast('Testimonial added successfully!');
    setTimeout(() => setShareToast(null), 2000);
  };

  // ================= FILTER =================
  const filteredPortfolio = designer?.portfolio
    ? selectedCategory === 'All'
      ? designer.portfolio
      : designer.portfolio.filter(item => item.category === selectedCategory)
    : [];

  const filteredDesignerData = designer
    ? { ...designer, portfolio: filteredPortfolio }
    : null;

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-50">
        <div className="animate-spin h-10 w-10 border-t-2 border-b-2 border-zinc-900 rounded-full" />
      </div>
    );
  }

  if (!designer) {
    return <div className="text-center py-24 text-zinc-400">Designer profile not found</div>;
  }

  // ================= UI =================
  return (
    <>
      <Navbar portfolioItems={designer.portfolio || []} />

      <div className="min-h-screen bg-[#f3f4f6] text-zinc-900 relative">

        <ToastNotification message={shareToast} />

        <ShareModal
          isOpen={shareModal.isOpen}
          url={shareModal.url}
          title={shareModal.title}
          onClose={() => setShareModal(prev => ({ ...prev, isOpen: false }))}
          onCopyLink={handleCopyLink}
        />

        {/* TOP NAV */}
        <div className="sticky top-0 bg-white border-b z-50 h-14 flex items-center">
          <div className="max-w-7xl mx-auto w-full px-4 flex justify-between">
            <button
              onClick={() => navigate('/designers')}
              className="flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-900"
            >
              <ArrowLeft size={14} /> Back
            </button>
            <span className="text-xs uppercase font-bold text-zinc-400">Portfolio</span>
          </div>
        </div>

        {/* CONTENT */}
        <div className="max-w-7xl mx-auto px-4 mt-6 grid lg:grid-cols-3 gap-6">

          <div className="lg:col-span-2 space-y-6">

            {/* ─── DYNAMIC OVERLAY WRAPPER FOR DESIGNER HEADER ─── */}
            <div className="relative rounded-2xl overflow-hidden group">
              <div className="absolute inset-x-0 top-0 h-44 sm:h-48 z-10 overflow-hidden rounded-t-2xl">
                <DesignerBannerTiles specialty={designer?.specialty} />
              </div>
              <DesignerHeader designer={designer} imgSrc={imgSrc} onShare={handleShareProfile} />
            </div>

            {designer.bio && (
              <div className="bg-white p-5 rounded-xl border">
                <h3 className="text-xs font-bold uppercase text-zinc-400 mb-2">Bio</h3>
                <p className="text-xs text-zinc-600 leading-relaxed whitespace-pre-line">{designer.bio}</p>
              </div>
            )}

            {availableCategories.length > 2 && (
              <div className="bg-white p-3 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-2 overflow-x-auto scrollbar-none">
                <div className="text-zinc-400 flex items-center gap-1 text-[11px] font-bold uppercase border-r pr-2 shrink-0">
                  <SlidersHorizontal size={12} />
                  <span>Filter</span>
                </div>
                <div className="flex gap-1">
                  {availableCategories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1 text-xs font-medium rounded-lg transition-all shrink-0 ${
                        selectedCategory === cat
                          ? 'bg-zinc-900 text-white shadow-sm'
                          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <ProjectFeed
              designer={filteredDesignerData}
              imgSrc={imgSrc}
              likes={likes}
              handleLikeToggle={handleLikeToggle}
              activeTestimonialBox={activeTestimonialBox}
              setActiveTestimonialBox={setActiveTestimonialBox}
              handleAddTestimonial={handleAddTestimonial}
              customTestimonials={customTestimonials}
              handleShareProject={handleShareProject}
            />
          </div>

          <Sidebar designer={designer} />

        </div>
      </div>
    </>
  );
}
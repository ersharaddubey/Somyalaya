import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { API_BASE } from './utils/constants';
import { imgSrc } from './utils/helpers';
import ToastNotification from './Profile/ToastNotification';
import ShareModal from './Profile/ShareModal';
import DesignerHeader from './Profile/DesignerHeader';
import ProjectFeed from './Profile/ProjectFeed';
import Sidebar from './Profile/Sidebar';
export default function DesignerProfile() {
  const {
    id
  } = useParams();
  const navigate = useNavigate();
  const [designer, setDesigner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [likes, setLikes] = useState({});
  const [shareToast, setShareToast] = useState(null);
  const [activeTestimonialBox, setActiveTestimonialBox] = useState(null);
  const [customTestimonials, setCustomTestimonials] = useState({});
  const [formInput, setFormInput] = useState({
    name: '',
    text: ''
  });
  const [shareModal, setShareModal] = useState({
    isOpen: false,
    url: '',
    title: ''
  });
  useEffect(() => {
    fetch(`${API_BASE}/api/public/designers/${id}`).then(r => r.json()).then(d => {
      setDesigner(d);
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
      }
    }).catch(err => {
      console.error("Error loading profile:", err);
      setLoading(false);
    });
  }, [id]);
  const handleLikeToggle = idx => {
    setLikes(prev => {
      const current = prev[idx] || {
        count: 0,
        liked: false
      };
      const isLiked = current.liked;
      return {
        ...prev,
        [idx]: {
          count: isLiked ? current.count - 1 : current.count + 1,
          liked: !isLiked
        }
      };
    });
  };
  const handleShareProfile = () => {
    const url = window.location.href;
    setShareModal({
      isOpen: true,
      url,
      title: designer?.name || 'Designer Profile'
    });
  };
  const handleShareProject = idx => {
    const url = `${window.location.origin}${window.location.pathname}?project=${idx}`;
    setShareModal({
      isOpen: true,
      url,
      title: designer?.portfolio?.[idx]?.title || 'Project'
    });
  };
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareModal.url);
      setShareModal(prev => ({
        ...prev,
        isOpen: false
      }));
      setTimeout(() => {
        setShareToast("Link copied to clipboard!");
        setTimeout(() => setShareToast(null), 2500);
      }, 800);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };
  const handleAddTestimonial = (projectIdx, data) => {
    if (!data?.text?.trim()) return;
    const newTestimonial = {
      text: data.text.trim(),
      clientName: data.clientName?.trim() || 'Anonymous Client'
    };
    setCustomTestimonials(prev => ({
      ...prev,
      [projectIdx]: [...(prev[projectIdx] || []), newTestimonial]
    }));
    setActiveTestimonialBox(null);
    setShareToast("Testimonial added successfully!");
    setTimeout(() => setShareToast(null), 2000);
  };
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen bg-babyblossom">
        <div className="animate-spin h-10 w-10 border-t-2 border-b-2 border-obsidianplum rounded-full" />
      </div>;
  }
  if (!designer) {
    return <div className="text-center py-24 text-greycarmine">
        Designer profile not found
      </div>;
  }
  return <div className="min-h-screen bg-[#111c24] text-white relative mb-42 pt-16">

      <ToastNotification message={shareToast} />

      <ShareModal isOpen={shareModal.isOpen} url={shareModal.url} title={shareModal.title} onClose={() => setShareModal(prev => ({
      ...prev,
      isOpen: false
    }))} onCopyLink={handleCopyLink} />

      
      <div className="sticky top-16 bg-[#111c24]/90 border-b border-glass-subtle backdrop-blur-md z-40 h-14 flex items-center shadow-sm">
        <div className="max-w-7xl mx-auto w-full px-6 flex justify-between items-center">
          <button onClick={() => navigate('/designers')} className="flex items-center gap-2 text-xs font-semibold text-white/70 hover:text-white border border-glass-light rounded-lg px-3 py-1.5 bg-white/5 transition-all">
            <ArrowLeft size={13} /> Back
          </button>
          <span className="text-xs uppercase font-bold tracking-widest text-white/50">Studio Profile Blueprint</span>
        </div>
      </div>

      
      <div className="max-w-7xl mx-auto px-6 mt-8 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">

          <DesignerHeader designer={designer} imgSrc={imgSrc} onShare={handleShareProfile} />

          {designer.bio && <div className="bg-glass-sidebar p-6 rounded-xl border border-glass-light backdrop-blur-md">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-3 border-b border-glass-subtle pb-1">Creative Bio</h3>
              <p className="text-xs text-white/80 leading-relaxed whitespace-pre-line font-light">
                {designer.bio}
              </p>
            </div>}

          <ProjectFeed designer={designer} imgSrc={imgSrc} likes={likes} handleLikeToggle={handleLikeToggle} activeTestimonialBox={activeTestimonialBox} setActiveTestimonialBox={setActiveTestimonialBox} formInput={formInput} setFormInput={setFormInput} handleAddTestimonial={handleAddTestimonial} customTestimonials={customTestimonials} handleShareProject={handleShareProject} />
        </div>

        
        <Sidebar designer={designer} />

      </div>
    </div>;
}

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { API_BASE } from './utils/constants';
import { imgSrc, slugify } from './utils/helpers';
import ToastNotification from './Profile/ToastNotification';
import ShareModal from './Profile/ShareModal';
import DesignerHeader from './Profile/DesignerHeader';
import ProjectFeed from './Profile/ProjectFeed';
import Sidebar from './Profile/Sidebar';

const parseProjectParam = (param, portfolioLength) => {
  if (param === null || param === undefined || !portfolioLength) return null;

  if (/^\d+$/.test(param)) {
    const n = Number(param);
    return n >= 0 && n < portfolioLength ? n : null;
  }

  const match = param.match(/-(\d+)$/);
  if (match) {
    const n = Number(match[1]);
    return n >= 0 && n < portfolioLength ? n : null;
  }

  return null;
};

export default function DesignerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [designer, setDesigner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [likes, setLikes] = useState({});
  const [shareToast, setShareToast] = useState(null);
  
  // Testimonial Box States
  const [activeTestimonialBox, setActiveTestimonialBox] = useState(null);
  const [customTestimonials, setCustomTestimonials] = useState({});
  const [formInput, setFormInput] = useState({ name: '', text: '' });
  
  const [shareModal, setShareModal] = useState({
    isOpen: false,
    url: '',
    title: ''
  });

  useEffect(() => {
    fetch(`${API_BASE}/api/public/designers/${id}`)
      .then(r => r.json())
      .then(d => {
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
      })
      .catch(err => {
        console.error("Error loading profile:", err);
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    if (loading || !designer) return;
    const params = new URLSearchParams(window.location.search);
    const projectParam = params.get('project');

    if (projectParam === null) {
      document.title = `${designer.name || 'Designer'} | Interior Designer Portfolio`;
      return;
    }

    const idx = parseProjectParam(projectParam, designer.portfolio?.length || 0);
    if (idx === null) return;

    const project = designer.portfolio[idx];
    if (project?.title) {
      document.title = `${project.title} by ${designer.name || 'Designer'} | Interior Design Project`;
    }

    const timer = setTimeout(() => {
      const el = document.getElementById(`project-case-${idx}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('ring-2', 'ring-obsidianplum', 'ring-offset-2');
        setTimeout(() => {
          el.classList.remove('ring-2', 'ring-obsidianplum', 'ring-offset-2');
        }, 3000);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [designer, loading]);

  const handleLikeToggle = idx => {
    setLikes(prev => {
      const current = prev[idx] || { count: 0, liked: false };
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
    const project = designer?.portfolio?.[idx];
    const slug = project?.slug || slugify(project?.title) || 'project';
    setShareModal({
      isOpen: true,
      url: `${window.location.origin}/projects/${slug}`,
      title: project?.title || 'Project'
    });
  };

  const handleCopyLink = async () => {
    const text = shareModal.url;
    let copied = false;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (err) {
      console.error("Clipboard API failed:", err);
    }

    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch (err) {
        console.error("Fallback copy failed:", err);
      }
    }

    setShareModal(prev => ({ ...prev, isOpen: false }));
    setShareToast(copied ? "Link copied to clipboard!" : "Copy failed — please copy manually");
    setTimeout(() => setShareToast(null), 2500);
  };

  // 🛠️ फिक्स 1: Testimonial बॉक्स टॉगल होने पर स्मूथ स्क्रॉल ट्रिगर
  const handleTestimonialToggle = (idx) => {
    if (activeTestimonialBox === idx) {
      setActiveTestimonialBox(null);
    } else {
      setActiveTestimonialBox(idx);
      // बॉक्स खुलने पर स्मूथ व्यू शिफ्ट ताकि लेआउट गैप न दिखे
      setTimeout(() => {
        const el = document.getElementById(`testimonial-box-${idx}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 150);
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
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#111c24]">
        <div className="animate-spin h-10 w-10 border-t-2 border-b-2 border-white rounded-full" />
      </div>
    );
  }

  if (!designer) {
    return <div className="text-center py-24 text-gray-400">Designer profile not found</div>;
  }

  return (
    <div className="min-h-screen bg-[#111c24] text-white relative pb-24 pt-16">
      <ToastNotification message={shareToast} />

      <ShareModal 
        isOpen={shareModal.isOpen} 
        url={shareModal.url} 
        title={shareModal.title} 
        onClose={() => setShareModal(prev => ({ ...prev, isOpen: false }))} 
        onCopyLink={handleCopyLink} 
      />

      <div className="sticky top-16 bg-[#111c24]/90 border-b border-white/10 backdrop-blur-md z-40 h-14 flex items-center shadow-sm">
        <div className="max-w-7xl mx-auto w-full px-6 flex justify-between items-center">
          <button onClick={() => navigate('/designers')} className="flex items-center gap-2 text-xs font-semibold text-white/70 hover:text-white border border-white/10 rounded-lg px-3 py-1.5 bg-white/5 transition-all">
            <ArrowLeft size={13} /> Back
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <DesignerHeader designer={designer} imgSrc={imgSrc} onShare={handleShareProfile} />

          {designer.bio && (
            <div className="bg-white/5 p-6 rounded-xl border border-white/10 backdrop-blur-md">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-3 border-b border-white/5 pb-1">Creative Bio</h3>
              <p className="text-xs text-white/80 leading-relaxed whitespace-pre-line font-light">
                {designer.bio}
              </p>
            </div>
          )}

          <ProjectFeed 
            designer={designer} 
            imgSrc={imgSrc} 
            likes={likes} 
            handleLikeToggle={handleLikeToggle} 
            activeTestimonialBox={activeTestimonialBox} 
            setActiveTestimonialBox={handleTestimonialToggle} // 👈 लिंक्ड अपडेटेड टॉगल फंक्शन
            formInput={formInput} 
            setFormInput={setFormInput} 
            handleAddTestimonial={handleAddTestimonial} 
            customTestimonials={customTestimonials} 
            handleShareProject={handleShareProject} 
          />
        </div>
        <Sidebar designer={designer} />
      </div>
    </div>
  );
}
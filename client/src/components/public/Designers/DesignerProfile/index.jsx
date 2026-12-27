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
import ProfileExtras from '../ProfileExtras';
import SEO from '../../../common/SEO';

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
    fetch(`${API_BASE}/api/public/designers/${id}`).then(r => {
      // An error reply must not be rendered as a designer with no posts
      if (!r.ok) throw new Error(`Designer request failed: ${r.status}`);
      return r.json();
    }).then(d => {
      setDesigner(d);
      // show the name in the address bar, also for old id links
      if (d.slug && d.slug !== id) navigate(`/designers/${d.slug}${window.location.search}`, { replace: true });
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
        el.classList.add('ring-2', '', 'ring-offset-2');
        setTimeout(() => {
          el.classList.remove('ring-2', '', 'ring-offset-2');
        }, 3000);
      }
    }, 400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [designer, loading]);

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

    setShareModal(prev => ({
      ...prev,
      isOpen: false
    }));
    setShareToast(copied ? "Link copied to clipboard!" : "Copy failed — please copy manually");
    setTimeout(() => setShareToast(null), 2500);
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
    return <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin h-10 w-10 border-t-2 border-b-2 rounded-full" />
      </div>;
  }
  if (!designer) {
    return <div className="text-center py-24">
        Designer profile not found
      </div>;
  }
  return <div className="min-h-screen relative mb-42 pt-16 bg-bg text-ink">

      <SEO
        title={`${designer.name || 'Designer'} | Interior Designer at Somyalaya`}
        description={(designer.bio || `View the work of ${designer.name || 'our designer'} at Somyalaya.`).slice(0, 160)}
        person={{
          name: designer.name || 'Designer',
          jobTitle: designer.title || 'Interior Designer',
          image: designer.avatar ? imgSrc(designer.avatar) : undefined,
          description: designer.bio || `${designer.name || 'Designer'} — Interior Designer at Somyalaya.`,
          sameAs: designer.socialLinks ? Object.values(designer.socialLinks).filter(Boolean) : [],
        }}
        breadcrumbs={[
          { name: 'Home', url: 'https://www.somyalaya.com' },
          { name: 'Designers', url: 'https://www.somyalaya.com/designers' },
          { name: designer.name || 'Designer', url: `https://www.somyalaya.com/designers/${designer.slug || id}` },
        ]}
      />

      <ToastNotification message={shareToast} />

      <ShareModal isOpen={shareModal.isOpen} url={shareModal.url} title={shareModal.title} onClose={() => setShareModal(prev => ({
      ...prev,
      isOpen: false
    }))} onCopyLink={handleCopyLink} />

      
      <div className="sticky top-16 bg-canvas/95 text-ink border-b border-line backdrop-blur-md z-40 h-14 flex items-center shadow-sm mt-16">
        <div className="max-w-7xl mx-auto w-full px-6 flex justify-between items-center">
          <button onClick={() => navigate('/designers')} className="flex items-center gap-2 text-xs font-semibold border border-line rounded-lg px-3 py-1.5 bg-surface text-ink hover:bg-brand-soft transition-all">
            <ArrowLeft size={13} /> Back
          </button>
        </div>
      </div>

      
      <div className="max-w-7xl mx-auto px-6 mt-8 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">

          <DesignerHeader designer={designer} imgSrc={imgSrc} onShare={handleShareProfile} />

          {designer.bio && <div className="bg-surface text-ink p-6 rounded-xl border border-line shadow-sm">
              <h3 className="text-[10px] font-bold uppercase tracking-widest mb-3 border-b pb-1">Creative Bio</h3>
              <p className="text-xs leading-relaxed whitespace-pre-line font-light">
                {designer.bio}
              </p>
            </div>}

          <ProjectFeed designer={designer} imgSrc={imgSrc} likes={likes} handleLikeToggle={handleLikeToggle} activeTestimonialBox={activeTestimonialBox} setActiveTestimonialBox={setActiveTestimonialBox} formInput={formInput} setFormInput={setFormInput} handleAddTestimonial={handleAddTestimonial} customTestimonials={customTestimonials} handleShareProject={handleShareProject} />

          <ProfileExtras key={designer._id} id={designer._id} name={designer.name} />
        </div>

        
        <Sidebar designer={designer} />

      </div>
    </div>;
}
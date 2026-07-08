import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ThumbsUp, MessageSquare, Send, Quote, ChevronDown, X } from 'lucide-react';
import TestimonialForm from '../../../components/public/Designers/DesignerProfile/Profile/TestimonialForm';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5001';

const imgSrc = url => {
  if (!url || url.trim() === '') return null;
  return url.startsWith('http') ? url : `${API_URL}${url}`;
};

const ProjectDetail = () => {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Local UI state (mirrors ProjectFeed.jsx) — not yet persisted to a backend,
  // since no like/testimonial endpoints exist for this route today.
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [testimonialOpen, setTestimonialOpen] = useState(false);
  const [customTestimonials, setCustomTestimonials] = useState([]);
  const [expandedFaqs, setExpandedFaqs] = useState({});
  const [activeLightboxImg, setActiveLightboxImg] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchProject = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await axios.get(`${API_URL}/api/public/projects/${slug}`);
        if (isMounted) {
          setData(res.data);
          setLikeCount(res.data?.project?.likeCount || 0);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.status === 404
              ? 'Ye project nahi mila.'
              : 'Kuch gadbad ho gayi, dobara try karo.'
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchProject();
    return () => { isMounted = false; };
  }, [slug]);

  const toggleFaq = faqIdx => {
    setExpandedFaqs(prev => ({ ...prev, [faqIdx]: !prev[faqIdx] }));
  };

  const handleLikeToggle = () => {
    setLiked(prev => !prev);
    setLikeCount(prev => (liked ? prev - 1 : prev + 1));
  };

  const handleAddTestimonial = testimonial => {
    setCustomTestimonials(prev => [...prev, testimonial]);
    setTestimonialOpen(false);
  };

  const handleShareProject = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: project?.title, url }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(url);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-[#111c24] flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-obsidianplum"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen w-full bg-[#111c24] flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <p className="text-sm text-greycarmine mb-4 font-medium">{error || 'Ye project nahi mila.'}</p>
        <Link to="/designers" className="text-blueloneliness text-xs font-bold uppercase tracking-wider underline">
          Sabhi designers dekho
        </Link>
      </div>
    );
  }

  const { designer, project } = data;
  const gallery = Array.isArray(project?.galleryUrls) ? project.galleryUrls : [];
  const approvedFaqs = Array.isArray(project?.faqs)
    ? project.faqs.filter(f => f.isApproved)
    : [];
  const parseServices = services => {
    if (!services) return [];
    if (Array.isArray(services)) return services;
    return services.split(',').map(s => s.trim()).filter(Boolean);
  };
  const servicesList = parseServices(project?.services);
  const imageCount = gallery.length;

  return (
    <div className="min-h-screen w-full bg-[#111c24] pt-28 pb-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">

        
        <div
          className="bg-babyblossom rounded-2xl border border-onionwhite/80 overflow-hidden shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] flex flex-col transition-all duration-300 hover:shadow-[0_8px_30px_-6px_rgba(0,0,0,0.08)]"
        >

          
          <div className="p-6 pb-4 flex justify-between items-center">
            <div className="flex gap-4 items-center">
              <div className="w-11 h-11 rounded-full overflow-hidden bg-babyblossom border border-onionwhite shadow-inner flex items-center justify-center">
                {designer?.profileImage ? (
                  <img src={imgSrc(designer.profileImage)} className="w-full h-full object-cover" alt="" />
                ) : (
                  <span className="text-sm font-extrabold text-obsidianplum">
                    {designer?.name ? designer.name.charAt(0).toUpperCase() : 'S'}
                  </span>
                )}
              </div>
              <div>
                {designer?.name && (
                  <Link
                    to={`/designers/${designer._id}`}
                    className="text-sm font-bold text-obsidianplum tracking-tight hover:underline"
                  >
                    {designer.name}
                  </Link>
                )}
                {project?.category && (
                  <p className="text-[11px] font-semibold text-greycarmine uppercase tracking-wider mt-0.5">
                    {project.category}
                    {project?.subCategory && (
                      <span className="text-greycarmine normal-case font-normal">
                        {' — '}{project.subCategory}
                      </span>
                    )}
                  </p>
                )}
              </div>
            </div>
            {project?.isFeatured && (
              <span className="bg-onionwhite/70 border border-amber-200/60 text-amber-800 font-bold px-2.5 py-1 rounded-md text-[10px] uppercase tracking-wider shadow-sm">
                ★ Featured
              </span>
            )}
          </div>

          
          <div className="px-6 pb-4">
            <h1 className="text-base font-bold text-obsidianplum tracking-tight leading-snug">{project?.title}</h1>
            {project?.description && (
              <p className="text-sm text-greycarmine mt-2 leading-relaxed font-normal whitespace-pre-line">
                {project.description}
              </p>
            )}
          </div>

          
          {servicesList.length > 0 && (
            <div className="px-6 pb-4 flex flex-wrap gap-2">
              {servicesList.map((s, idx) => (
                <span
                  key={idx}
                  className="bg-babyblossom text-greycarmine text-[11px] px-3 py-1 rounded-full font-medium border border-onionwhite/50 hover:bg-onionwhite transition cursor-default"
                >
                  {s}
                </span>
              ))}
            </div>
          )}

          
          {imageCount > 0 && (
            <div className="px-6 pb-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-greycarmine mb-3">
                Project Gallery ({imageCount} {imageCount === 1 ? 'Image' : 'Images'})
              </p>
              <div
                className={`grid gap-4 ${
                  imageCount === 1
                    ? 'grid-cols-1 max-w-2xl'
                    : imageCount === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
                }`}
              >
                {gallery.map((img, idx) => (
                  <div
                    key={idx}
                    className={`relative group overflow-hidden rounded-xl border border-onionwhite/60 bg-babyblossom shadow-sm cursor-pointer ${
                      imageCount === 1 ? 'aspect-[16/10]' : 'aspect-[4/3]'
                    }`}
                    onClick={() => setActiveLightboxImg(imgSrc(img))}
                  >
                    <img
                      src={imgSrc(img)}
                      alt={`${project?.title || 'Project'} ${idx + 1}`}
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-102"
                    />
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition duration-300 flex items-center justify-center">
                      <span className="bg-babyblossom/90 backdrop-blur-sm text-obsidianplum text-xs font-semibold px-3 py-1.5 rounded-full shadow-md transform translate-y-2 group-hover:translate-y-0 transition duration-300">
                        View Image
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          
          {approvedFaqs.length > 0 && (
            <div className="px-6 pb-6 border-t border-onionwhite pt-6 bg-babyblossom/20">
              <p className="text-[11px] font-bold uppercase tracking-widest text-greycarmine mb-4 flex items-center gap-2">
                <MessageSquare size={13} className="text-greycarmine" />
                Project Q&A
                <span className="normal-case font-medium text-greycarmine/80">({approvedFaqs.length})</span>
              </p>
              <div className="space-y-2.5">
                {approvedFaqs.map((faq, faqIdx) => {
                  const isExpanded = !!expandedFaqs[faqIdx];
                  return (
                    <div
                      key={faqIdx}
                      className="border border-onionwhite/80 rounded-xl overflow-hidden bg-babyblossom shadow-2xs transition-all duration-200"
                    >
                      <button
                        type="button"
                        onClick={() => toggleFaq(faqIdx)}
                        className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-babyblossom/60 transition"
                      >
                        <span className="text-xs font-bold text-obsidianplum pr-4 tracking-tight">{faq.question}</span>
                        <ChevronDown
                          size={16}
                          className={`text-greycarmine shrink-0 transition-transform duration-300 ${
                            isExpanded ? 'rotate-180 text-obsidianplum' : ''
                          }`}
                        />
                      </button>
                      {isExpanded && (
                        <div className="px-5 pb-4 pt-1.5 border-t border-onionwhite bg-babyblossom/30">
                          <p className="text-xs text-greycarmine leading-relaxed font-normal">{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          
          <div className="mx-6 py-3 flex justify-between items-center text-xs text-greycarmine border-b border-onionwhite font-medium">
            <div className="flex items-center gap-2 bg-babyblossom px-2.5 py-1 rounded-full border border-onionwhite">
              <span className="text-[11px]">👍</span>
              <span className="text-greycarmine font-semibold">{likeCount} Likes</span>
            </div>
            <span className="text-[11px] tracking-wider uppercase font-bold text-emerald-600 flex items-center gap-1">
              ✓ Verified Blueprint
            </span>
          </div>

          
          <div className="grid grid-cols-3 text-xs text-greycarmine bg-babyblossom/40 font-semibold border-b border-onionwhite/50">
            <button
              onClick={handleLikeToggle}
              className={`py-3.5 hover:bg-onionwhite/50 flex justify-center items-center gap-2 border-r border-onionwhite transition ${
                liked ? 'text-blueloneliness font-bold bg-blueloneliness/10' : ''
              }`}
            >
              <ThumbsUp size={14} className={liked ? 'fill-blueloneliness text-blueloneliness' : 'text-greycarmine'} />
              Like
            </button>
            <button
              onClick={() => setTestimonialOpen(prev => !prev)}
              className={`py-3.5 hover:bg-onionwhite/50 flex justify-center items-center gap-2 border-r border-onionwhite transition ${
                testimonialOpen ? 'bg-onionwhite text-obsidianplum font-bold' : ''
              }`}
            >
              <MessageSquare size={14} className={testimonialOpen ? 'text-obsidianplum' : 'text-greycarmine'} />
              Testimonial
            </button>
            <button
              onClick={handleShareProject}
              className="py-3.5 hover:bg-onionwhite/50 flex justify-center items-center gap-2 transition hover:text-obsidianplum"
            >
              <Send size={14} className="text-greycarmine" />
              Share
            </button>
          </div>

          
          <TestimonialForm
            isOpen={testimonialOpen}
            onClose={() => setTestimonialOpen(false)}
            onSubmit={handleAddTestimonial}
          />

          
          {(project?.testimonial || customTestimonials.length > 0) && (
            <div className="mx-6 mt-4 mb-5 space-y-3">
              {project?.testimonial && (
                <div className="bg-babyblossom p-4 rounded-xl flex gap-3 border border-onionwhite/60 shadow-2xs">
                  <Quote size={16} className="text-greycarmine shrink-0 mt-0.5" />
                  <p className="text-xs italic text-greycarmine leading-relaxed">"{project.testimonial}"</p>
                </div>
              )}
              {customTestimonials.map((t, idx) => (
                <div key={idx} className="bg-onionwhite/40 p-4 rounded-xl flex gap-3 border border-amber-100/80 shadow-2xs">
                  <Quote size={16} className="text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs italic text-obsidianplum font-medium leading-relaxed">"{t.text}"</p>
                    <p className="text-[10px] uppercase tracking-wider text-amber-800 font-bold mt-2">— {t.clientName}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      
      {activeLightboxImg && (
        <div
          className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4"
          onClick={() => setActiveLightboxImg(null)}
        >
          <button className="absolute top-6 right-6 text-white bg-babyblossom/10 p-2 rounded-full">
            <X size={22} />
          </button>
          <img src={activeLightboxImg} className="max-w-5xl max-h-[90vh] rounded-xl object-contain" alt="" />
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
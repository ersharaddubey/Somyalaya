import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import LeadGeneration from "../../../components/common/LeadGeneration";

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const MyProjects = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [decisionSubmitting, setDecisionSubmitting] = useState(false);
  const [decisionError, setDecisionError] = useState("");

  useEffect(() => {
    fetchProjects();
    fetchLeads();
  }, []);

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE}/api/customer/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeads = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE}/api/customer/leads`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setLeads(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveDesign = async project => {
    setDecisionSubmitting(true);
    setDecisionError("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE}/api/customer/projects/${project._id}/design-link/approve`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Kuch galat hua");
      // Design approve hone ke baad seedha appointments page par le jao,
      // taaki customer apni site-visit / consultation book kar sake
      navigate("/customer/appointments");
    } catch (err) {
      setDecisionError(err.message || "Kuch galat hua, dobara try karo");
    } finally {
      setDecisionSubmitting(false);
    }
  };

  const handleRejectDesign = async project => {
    if (!rejectReason.trim()) {
      setDecisionError("Reject karne ke liye reason batana zaroori hai");
      return;
    }
    setDecisionSubmitting(true);
    setDecisionError("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE}/api/customer/projects/${project._id}/design-link/reject`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ reason: rejectReason.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Kuch galat hua");
      setShowRejectBox(false);
      setRejectReason("");
      setSelected(data.project);
      fetchProjects();
    } catch (err) {
      setDecisionError(err.message || "Kuch galat hua, dobara try karo");
    } finally {
      setDecisionSubmitting(false);
    }
  };

  // स्टेटस के अनुसार कलर्स
  const statusColor = {
    pending: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    "in-progress": "bg-blue-500/10 text-blue-400 border border-blue-500/20",
    completed: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    cancelled: "bg-red-500/10 text-red-400 border border-red-500/20",
    all: "bg-white/10 text-white"
  };

  const filteredProjects = filter === "all" 
    ? projects 
    : projects.filter(p => p.status === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t border-t-white/60 border-white/10" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-black/10 p-4 rounded-2xl border border-border-glass-subtle/30 backdrop-blur-md">
        <div>
          <div className="text-[10px] text-white/50 font-black uppercase tracking-[0.3em] mb-0.5">Customer Workspace</div>
          <h1 className="text-2xl font-black uppercase tracking-wide text-white">My Projects</h1>
          <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mt-0.5">Track all your design projects</p>
        </div>
        <button
          onClick={() => setShowLeadForm(true)}
          className="bg-white text-[#152530] hover:bg-white/90 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md cursor-pointer select-none"
        >
          + New Project
        </button>
      </div>

      {/* My Inquiries / Leads */}
      {leads.length > 0 && (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-black uppercase tracking-wide text-white">My Inquiries</h2>
            <p className="text-[10px] text-white/30 font-bold uppercase tracking-wider">Live status of your quote requests</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {leads.map(lead => (
              <div key={lead._id} className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-lg backdrop-blur-sm">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-white font-bold text-sm tracking-wide uppercase">
                    {lead.serviceType || lead.projectType || "Requirement Inquiry"}
                  </h3>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${statusColor[lead.status] || statusColor.pending}`}>
                    {lead.status || "pending"}
                  </span>
                </div>
                <p className="text-white/60 text-xs line-clamp-2 mb-2">{lead.requirements || lead.message || "No additional requirements stated."}</p>
                <div className="text-[10px] text-white/30 font-semibold mt-4">
                  DATE: {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : "Recent"}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Project Status Filters */}
      <div className="flex gap-1.5 bg-black/20 p-1 rounded-xl w-max border border-border-glass-subtle/40 backdrop-blur-md">
        {["all", "pending", "in-progress", "completed", "cancelled"].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition cursor-pointer select-none ${
              filter === s 
                ? "bg-white text-[#152530] shadow-md" 
                : "text-white/40 hover:text-white"
            }`}
          >
            {s === "all" ? "All" : s}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-16 bg-white/5 border border-white/10 rounded-2xl shadow-lg">
          <p className="text-4xl mb-2">📂</p>
          <p className="text-xs uppercase font-black tracking-widest text-white/30">No active projects yet</p>
          <button
            onClick={() => setShowLeadForm(true)}
            className="text-white bg-white/5 hover:bg-white/10 text-xs font-black uppercase tracking-widest border border-white/10 px-4 py-2 rounded-xl mt-4 inline-block transition-all cursor-pointer select-none"
          >
            Create your first project →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map(project => (
            <div
              key={project._id}
              onClick={() => {
                setSelected(project);
                setShowRejectBox(false);
                setRejectReason("");
                setDecisionError("");
              }}
              className="bg-white/5 border border-white/10 hover:border-white/20 rounded-2xl p-5 transition-all shadow-lg hover:-translate-y-0.5 cursor-pointer backdrop-blur-sm"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-white font-bold text-sm tracking-wide uppercase">
                  {project.title || project.name || "Untitled Project"}
                </h3>
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${statusColor[project.status] || statusColor['in-progress']}`}>
                  {project.status}
                </span>
              </div>
              <p className="text-white/60 text-xs line-clamp-2 mb-4">{project.description || "No description provided."}</p>
              
              <div className="flex justify-between items-center pt-3 border-t border-white/5 text-[10px] font-bold text-white/40 tracking-wider">
                <span>BUDGET: {project.budget ? `₹${project.budget}` : "N/A"}</span>
                {/* 🔥 अगर लिंक अप्रूव हो चुका है, तो कार्ड के बाहर भी छोटा सा इंडिकेटर दिखेगा */}
                {project.designLinkStatus === "approved" ? (
                  <span className="text-emerald-400 animate-pulse flex items-center gap-1">✨ VIEW DESIGN →</span>
                ) : (
                  <span>VIEW DETAILS →</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Sidebar Modal */}
      {selected && (
        <>
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-40" onClick={() => setSelected(null)} />
          <div className="fixed top-0 right-0 h-full w-full max-w-md bg-[#121c24] border-l border-white/10 z-50 overflow-y-auto shadow-2xl p-6 text-white animate-slideIn">
            <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
              <div>
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${statusColor[selected.status]}`}>
                  {selected.status}
                </span>
                <h2 className="text-xl font-black uppercase tracking-wide mt-1">{selected.title || selected.name}</h2>
              </div>
              <button onClick={() => {
                setSelected(null);
                setShowRejectBox(false);
                setRejectReason("");
                setDecisionError("");
              }} className="text-white/40 hover:text-white text-sm font-bold">✕ CLOSE</button>
            </div>

            <div className="space-y-6 text-xs">
              {/* 🔥 NEW: Approved Design Link Section (केवल तभी दिखेगा जब status 'approved' होगा) */}
              {selected.designLinkStatus === "approved" && Array.isArray(selected.designLinks) && selected.designLinks.length > 0 && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 space-y-2.5 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                  <div className="flex items-center gap-2">
                    <span className="text-base">✨</span>
                    <div>
                      <h4 className="text-emerald-400 uppercase font-black tracking-widest text-[10px]">
                        Your Design{selected.designLinks.length > 1 ? "s are" : " is"} Ready!
                      </h4>
                      <p className="text-white/50 text-[9px] uppercase tracking-wider">Approved by Admin</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {selected.designLinks.map((link, i) => (
                      <a 
                        key={i}
                        href={link} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="block text-center bg-emerald-500 hover:bg-emerald-600 text-[#121c24] font-black uppercase tracking-widest py-3 rounded-lg text-[10px] transition shadow-md select-none"
                      >
                        🔗 Open Project Presentation{selected.designLinks.length > 1 ? ` ${i + 1}` : ""}
                      </a>
                    ))}
                  </div>

                  {/* Customer decision area */}
                  {selected.customerDesignDecision === "approved" ? (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 text-center">
                      <p className="text-emerald-400 font-black text-[10px] uppercase tracking-widest">✓ Aapne is design ko approve kar diya hai</p>
                      <button
                        onClick={() => navigate("/customer/appointments")}
                        className="mt-2 text-[9px] font-black uppercase tracking-widest text-white/70 hover:text-white underline"
                      >
                        Book Appointment →
                      </button>
                    </div>
                  ) : selected.customerDesignDecision === "rejected" ? (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                      <p className="text-red-400 font-black text-[10px] uppercase tracking-widest mb-1">✕ Aapne is design ko reject kar diya hai</p>
                      {selected.customerDesignRejectReason && (
                        <p className="text-white/60 text-[10px] leading-relaxed">Reason: {selected.customerDesignRejectReason}</p>
                      )}
                    </div>
                  ) : !showRejectBox ? (
                    <div className="flex gap-2 pt-1">
                      <button
                        disabled={decisionSubmitting}
                        onClick={() => handleApproveDesign(selected)}
                        className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-[#121c24] font-black uppercase tracking-widest py-2.5 rounded-lg text-[10px] transition disabled:opacity-50"
                      >
                        {decisionSubmitting ? "..." : "✓ Approve"}
                      </button>
                      <button
                        disabled={decisionSubmitting}
                        onClick={() => {
                          setShowRejectBox(true);
                          setDecisionError("");
                        }}
                        className="flex-1 bg-white/5 hover:bg-red-500/10 border border-white/10 hover:border-red-500/30 text-white/70 hover:text-red-400 font-black uppercase tracking-widest py-2.5 rounded-lg text-[10px] transition disabled:opacity-50"
                      >
                        ✕ Reject
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2 pt-1">
                      <textarea
                        value={rejectReason}
                        onChange={e => setRejectReason(e.target.value)}
                        placeholder="Aap design kyu reject kar rahe hain? Designer ko ye reason dikhega..."
                        rows={3}
                        className="w-full text-[11px] font-medium px-3 py-2.5 bg-black/30 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-red-500/40 resize-none"
                      />
                      <div className="flex gap-2">
                        <button
                          disabled={decisionSubmitting || !rejectReason.trim()}
                          onClick={() => handleRejectDesign(selected)}
                          className="flex-1 bg-red-500 hover:bg-red-600 text-white font-black uppercase tracking-widest py-2.5 rounded-lg text-[10px] transition disabled:opacity-40"
                        >
                          {decisionSubmitting ? "Submitting..." : "Submit Rejection"}
                        </button>
                        <button
                          disabled={decisionSubmitting}
                          onClick={() => {
                            setShowRejectBox(false);
                            setRejectReason("");
                            setDecisionError("");
                          }}
                          className="px-4 bg-white/5 border border-white/10 text-white/60 hover:text-white font-black uppercase tracking-widest py-2.5 rounded-lg text-[10px] transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {decisionError && (
                    <p className="text-red-400 text-[10px] font-bold text-center pt-1">{decisionError}</p>
                  )}
                </div>
              )}

              <div>
                <h4 className="text-white/40 uppercase font-bold tracking-wider mb-1">Description</h4>
                <p className="text-white/80 leading-relaxed">{selected.description || "No detailed description available."}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-white/5 p-4 rounded-xl border border-white/5">
                <div>
                  <h4 className="text-white/40 uppercase font-bold tracking-wider mb-0.5">Budget</h4>
                  <p className="text-white font-bold text-sm">{selected.budget ? `₹${selected.budget}` : "N/A"}</p>
                </div>
                <div>
                  <h4 className="text-white/40 uppercase font-bold tracking-wider mb-0.5">Timeline</h4>
                  <p className="text-white font-bold text-sm">{selected.timeline || "TBD"}</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <LeadGeneration 
        isOpen={showLeadForm} 
        onClose={() => {
          setShowLeadForm(false);
          fetchProjects();
          fetchLeads();
        }} 
        source="My Projects" 
      />

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};

export default MyProjects;
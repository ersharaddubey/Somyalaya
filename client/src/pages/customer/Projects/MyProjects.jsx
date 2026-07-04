import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import LeadGeneration from "../../../components/common/LeadGeneration";
const MyProjects = () => {
  const [projects, setProjects] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [showLeadForm, setShowLeadForm] = useState(false);
  useEffect(() => {
    fetchProjects();
    fetchLeads();
  }, []);
  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/projects`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      setProjects(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  const fetchLeads = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/leads`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      setLeads(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };
  const statusColor = {
    pending: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    "in-progress": "bg-blue-500/10 text-blue-400 border border-blue-500/20",
    completed: "bg-glass-leads text-emerald-400 border border-emerald-500/20",
    cancelled: "bg-red-500/10 text-red-400 border border-red-500/20"
  };
  const LEAD_STATUS_CONFIG = {
    new: {
      label: "New Lead",
      color: "bg-violet-500/10 text-violet-400 border border-violet-500/20"
    },
    contacted: {
      label: "Contacted",
      color: "bg-amber-500/10 text-amber-400 border border-amber-500/20"
    },
    assigned: {
      label: "Designer Assigned",
      color: "bg-blue-500/10 text-blue-400 border border-blue-500/20"
    },
    quoted: {
      label: "Quoted",
      color: "bg-sky-500/10 text-sky-400 border border-sky-500/20"
    },
    converted: {
      label: "Converted",
      color: "bg-glass-leads text-emerald-400 border border-emerald-500/20"
    },
    dropped: {
      label: "Dropped",
      color: "bg-white/5 text-white/40 border border-border-glass-subtle"
    }
  };
  const filtered = filter === "all" ? projects : projects.filter(p => p.status === filter);
  if (loading) return <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-t border-t-white/60 border-white/10" />
    </div>;
  return <div className="max-w-6xl mx-auto space-y-6">
      
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-black/10 p-4 rounded-2xl border border-border-glass-subtle/30 backdrop-blur-md">
        <div>
          <div className="text-[10px] text-white/50 font-black uppercase tracking-[0.3em] mb-0.5">Customer Workspace</div>
          <h1 className="text-2xl font-black uppercase tracking-wide text-white">My Projects</h1>
          <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mt-0.5">Track all your design projects</p>
        </div>
        <div role="button" tabIndex={0} onClick={() => setShowLeadForm(true)} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') setShowLeadForm(true);
      }} className="bg-white text-[#152530] hover:bg-white/90 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md cursor-pointer select-none">
          + New Project
        </div>
      </div>

      
      {leads.length > 0 && <div className="space-y-4">
          <div>
            <h2 className="text-lg font-black uppercase tracking-wide text-white">My Inquiries</h2>
            <p className="text-[10px] text-white/30 font-bold uppercase tracking-wider">Live status of the quote requests you've submitted</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {leads.map(lead => <div key={lead._id} className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl p-5 shadow-glass-depth">
                <div className="flex justify-between items-start mb-3 gap-2">
                  <h3 className="font-black text-sm uppercase tracking-wide text-white">
                    {lead.propertyType || "Quote Request"}
                  </h3>
                  <span className={`text-[9px] px-2 py-0.5 rounded-md font-black uppercase tracking-widest ${LEAD_STATUS_CONFIG[lead.status]?.color || "bg-white/5 text-white/40 border border-border-glass-subtle"}`}>
                    {LEAD_STATUS_CONFIG[lead.status]?.label || lead.status}
                  </span>
                </div>
                
                <div className="text-[11px] text-white/50 space-y-2 pt-3 border-t border-border-glass-subtle/50">
                  {lead.city && <p className="flex items-center justify-between">
                      <span className="text-white/40 font-bold uppercase tracking-wider">📍 City</span>
                      <span className="font-black text-white uppercase tracking-wide">{lead.city}</span>
                    </p>}
                  {lead.budget && <p className="flex items-center justify-between">
                      <span className="text-white/40 font-bold uppercase tracking-wider">💰 Budget</span>
                      <span className="font-black text-white uppercase tracking-wide">{lead.budget}</span>
                    </p>}
                  <p className="flex items-center justify-between">
                    <span className="text-white/40 font-bold uppercase tracking-wider">👤 Designer</span>
                    <span className="font-black text-white/80 uppercase tracking-wide">{lead.assignedDesigner?.name || "Not assigned"}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="text-white/40 font-bold uppercase tracking-wider">📅 Submitted</span>
                    <span className="font-mono font-bold text-white/40">{new Date(lead.createdAt).toLocaleDateString("en-IN", {
                  day: 'numeric',
                  month: 'short'
                })}</span>
                  </p>
                </div>
              </div>)}
          </div>
        </div>}

      
      <div className="flex gap-1.5 bg-black/20 p-1 rounded-xl w-max border border-border-glass-subtle/40 backdrop-blur-md">
        {["all", "pending", "in-progress", "completed", "cancelled"].map(s => <div key={s} role="button" tabIndex={0} onClick={() => setFilter(s)} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') setFilter(s);
      }} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition cursor-pointer select-none ${filter === s ? "bg-white text-[#152530] shadow-md" : "text-white/40 hover:text-white"}`}>
            {s}
          </div>)}
      </div>

      
      {filtered.length === 0 ? <div className="text-center py-16 bg-glass-sidebar border border-border-glass-subtle rounded-2xl shadow-glass-depth">
          <p className="text-4xl mb-2">📂</p>
          <p className="text-xs uppercase font-black tracking-widest text-white/30">No active projects logged in this pipeline.</p>
          <div role="button" tabIndex={0} onClick={() => setShowLeadForm(true)} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') setShowLeadForm(true);
      }} className="text-white bg-white/5 hover:bg-white/10 text-xs font-black uppercase tracking-widest border border-border-glass-subtle px-4 py-2 rounded-xl mt-4 inline-block transition-all cursor-pointer select-none">
            Create your first project →
          </div>
        </div> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project, i) => <div key={i} role="button" tabIndex={0} onClick={() => setSelected(project)} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') setSelected(project);
      }} className="bg-glass-sidebar border border-border-glass-subtle hover:border-white/20 rounded-2xl p-5 transition-all shadow-glass-depth hover:-translate-y-0.5 cursor-pointer outline-none">
              <div className="flex justify-between items-start mb-3 gap-2">
                <h3 className="font-black text-sm uppercase tracking-wide text-white">{project.name}</h3>
                <span className={`text-[9px] px-2 py-0.5 rounded-md font-black uppercase tracking-widest border ${statusColor[project.status] || "bg-white/5 text-white/40 border-border-glass-subtle"}`}>
                  {project.status || "Pending"}
                </span>
              </div>
              <p className="text-white/50 text-xs leading-relaxed mb-4 line-clamp-2 font-medium">{project.description || "No specific configuration parameters logged."}</p>
              
              <div className="text-[11px] text-white/40 space-y-2 pt-3 border-t border-border-glass-subtle/50 font-bold uppercase tracking-wider">
                <p className="flex items-center justify-between"><span>👤 Designer</span> <span className="font-black text-white/80 lowercase tracking-normal">{project.designer?.name || "Not assigned"}</span></p>
                <p className="flex items-center justify-between"><span>📅 Created</span> <span className="font-mono text-white/40">{new Date(project.createdAt).toLocaleDateString("en-IN", {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })}</span></p>
                {project.budget && <p className="flex items-center justify-between"><span>💰 Budget</span> <span className="font-black text-white">₹{project.budget.toLocaleString("en-IN")}</span></p>}
              </div>
            </div>)}
        </div>}

      
      {selected && <>
          
          <div role="presentation" className="fixed inset-0 bg-black/60 backdrop-blur-md z-40 transition-opacity" onClick={() => setSelected(null)} />

          
          <div className="fixed top-0 right-0 h-full w-full max-w-md bg-glass-sidebar border-l border-border-glass-subtle z-50 overflow-y-auto shadow-2xl backdrop-blur-xl animate-[slideIn_0.25s_ease-out] flex flex-col justify-between">
            
            
            <div className="p-6 space-y-6">
              
              <div className="flex justify-between items-start gap-4 pb-4 border-b border-border-glass-subtle/40">
                <div className="flex-1">
                  <span className={`text-[9px] px-2.5 py-1 rounded-md font-black uppercase tracking-widest border ${statusColor[selected.status] || "bg-white/5 text-white/40 border-border-glass-subtle"}`}>
                    {selected.status || "Pending"}
                  </span>
                  <h2 className="text-xl font-black uppercase tracking-wide text-white mt-3">{selected.name}</h2>
                </div>
                <div role="button" tabIndex={0} onClick={() => setSelected(null)} onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') setSelected(null);
            }} className="bg-white/5 border border-border-glass-subtle hover:bg-white/10 text-white/60 p-2 rounded-xl transition cursor-pointer select-none">
                  ✕
                </div>
              </div>

              
              <div className="space-y-1.5">
                <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Description</p>
                <p className="text-white/70 text-xs leading-relaxed bg-black/10 border border-border-glass-subtle/30 rounded-xl p-4 font-medium">
                  {selected.description || "No detailed configuration blueprints provided."}
                </p>
              </div>

              
              <div className="space-y-2">
                <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Project Parameters</p>
                <div className="divide-y divide-border-glass-subtle/30 rounded-xl overflow-hidden border border-border-glass-subtle bg-black/10 text-xs">
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-white/40 font-bold uppercase tracking-wider">👤 Designer</span>
                    <span className="text-white font-black uppercase tracking-wide">{selected.designer?.name || "Not assigned"}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-white/40 font-bold uppercase tracking-wider">📅 Log Date</span>
                    <span className="text-white font-mono font-bold">{new Date(selected.createdAt).toLocaleDateString("en-IN")}</span>
                  </div>
                  {selected.budget && <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-white/40 font-bold uppercase tracking-wider">💰 Budget Parameters</span>
                      <span className="text-white font-black tracking-wide">₹{selected.budget.toLocaleString("en-IN")}</span>
                    </div>}
                  {selected.roomType && <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-white/40 font-bold uppercase tracking-wider">🏠 Allocation Area</span>
                      <span className="text-white font-black uppercase tracking-wide">{selected.roomType}</span>
                    </div>}
                  {selected.address && <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-white/40 font-bold uppercase tracking-wider">📍 Installation Site</span>
                      <span className="text-white/80 font-semibold">{selected.address}</span>
                    </div>}
                </div>
              </div>

              
              {selected.quotation && <div className="space-y-1.5">
                  <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Commercial Quotation</p>
                  <div className="bg-black/20 border border-border-glass-subtle rounded-xl p-4 flex items-center justify-between shadow-sm">
                    <div>
                      <p className="text-white text-base font-mono font-black">₹{selected.quotation.amount?.toLocaleString("en-IN")}</p>
                      <p className="text-white/30 text-[9px] font-black uppercase tracking-widest mt-0.5">Status: {selected.quotation.status}</p>
                    </div>
                    <span className={`text-[9px] px-2 py-0.5 rounded-md font-black uppercase tracking-widest border ${statusColor[selected.quotation.status] || "bg-white/5 text-white/40 border-border-glass-subtle"}`}>
                      {selected.quotation.status}
                    </span>
                  </div>
                </div>}
            </div>

            
            <div className="p-6 border-t border-border-glass-subtle/40 space-y-2 bg-black/10">
              <Link to={`/customer/projects/${selected._id}`} className="block w-full text-center bg-white text-[#152530] hover:bg-white/90 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md">
                View Full Repository →
              </Link>
              <div role="button" tabIndex={0} onClick={() => setSelected(null)} onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') setSelected(null);
          }} className="w-full text-center bg-white/5 border border-border-glass-subtle text-white/60 hover:text-white hover:bg-white/10 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition cursor-pointer select-none">
                Dismiss
              </div>
            </div>
            
          </div>
        </>}

      
      <LeadGeneration isOpen={showLeadForm} onClose={() => {
      setShowLeadForm(false);
      fetchProjects();
      fetchLeads();
    }} source="My Projects" />

      
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>;
};
export default MyProjects;

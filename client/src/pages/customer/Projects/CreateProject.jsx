import { useState } from "react";
import { useNavigate } from "react-router-dom";

const CreateProject = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    budget: "",
    deadline: "",
    requirements: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const categories = ["Interior Design", "Logo Design", "UI/UX Design", "Branding", "Architecture", "Other"];

  const handleChange = e => setForm({
    ...form,
    [e.target.name]: e.target.value
  });

  const handleSubmit = async () => {
    if (!form.name || !form.category) {
      setError("Project name aur category required hai!");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        navigate("/customer/projects");
      } else {
        const data = await res.json();
        setError(data.message || "Something went wrong!");
      }
    } catch (err) {
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 p-1">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-black/10 p-4 rounded-2xl border border-white/5 backdrop-blur-md">
        <div>
          <button 
            onClick={() => navigate(-1)} 
            className="text-white/40 hover:text-white text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-1 transition"
          >
            ← Back
          </button>
          <div className="text-[10px] text-white/50 font-black uppercase tracking-[0.3em] mb-0.5">Workspace Setup</div>
          <h1 className="text-2xl font-black uppercase tracking-wide text-white">Create New Project</h1>
          <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mt-0.5">Fill in the details to get started</p>
        </div>
      </div>

      {/* Error Message Box */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-black uppercase tracking-wider shadow-lg">
          ⚠️ {error}
        </div>
      )}

      {/* Dark Glassmorphic Form Card */}
      <div className="bg-white/5 rounded-2xl p-6 border border-white/10 shadow-xl backdrop-blur-sm space-y-5">
        {/* Project Name */}
        <div>
          <label className="block text-white/50 text-[10px] font-black uppercase tracking-widest mb-2">Project Name *</label>
          <input 
            type="text" 
            name="name" 
            value={form.name} 
            onChange={handleChange} 
            placeholder="e.g. My Office Interior" 
            className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-xs font-bold placeholder:text-white/20 focus:outline-none focus:border-white/30 focus:bg-black/40 transition" 
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-white/50 text-[10px] font-black uppercase tracking-widest mb-2">Category *</label>
          <div className="relative">
            <select 
              name="category" 
              value={form.category} 
              onChange={handleChange} 
              className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-xs font-bold focus:outline-none focus:border-white/30 focus:bg-black/40 transition appearance-none cursor-pointer"
            >
              <option value="" className="bg-[#121c24] text-white/40">Select category...</option>
              {categories.map(c => (
                <option key={c} value={c} className="bg-[#121c24] text-white font-semibold">{c}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-white/40 text-[9px]">
              ▼
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-white/50 text-[10px] font-black uppercase tracking-widest mb-2">Description</label>
          <textarea 
            name="description" 
            value={form.description} 
            onChange={handleChange} 
            rows={3} 
            placeholder="Project ke baare mein briefly batao..." 
            className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-xs font-bold placeholder:text-white/20 focus:outline-none focus:border-white/30 focus:bg-black/40 transition resize-none leading-relaxed" 
          />
        </div>

        {/* Budget & Deadline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-white/50 text-[10px] font-black uppercase tracking-widest mb-2">Budget (₹)</label>
            <input 
              type="number" 
              name="budget" 
              value={form.budget} 
              onChange={handleChange} 
              placeholder="e.g. 50000" 
              className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-xs font-bold placeholder:text-white/20 focus:outline-none focus:border-white/30 focus:bg-black/40 transition" 
            />
          </div>
          <div>
            <label className="block text-white/50 text-[10px] font-black uppercase tracking-widest mb-2">Deadline</label>
            <input 
              type="date" 
              name="deadline" 
              value={form.deadline} 
              onChange={handleChange} 
              className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-xs font-bold focus:outline-none focus:border-white/30 focus:bg-black/40 transition color-scheme-dark" 
              style={{ colorScheme: 'dark' }} // कैलेंडर का डिफ़ॉल्ट पॉपअप डार्क मोड में रखने के लिए
            />
          </div>
        </div>

        {/* Special Requirements */}
        <div>
          <label className="block text-white/50 text-[10px] font-black uppercase tracking-widest mb-2">Special Requirements</label>
          <textarea 
            name="requirements" 
            value={form.requirements} 
            onChange={handleChange} 
            rows={4} 
            placeholder="Koi specific requirements hain toh yahan likho..." 
            className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white text-xs font-bold placeholder:text-white/20 focus:outline-none focus:border-white/30 focus:bg-black/40 transition resize-none leading-relaxed" 
          />
        </div>

        {/* Submit Button */}
        <button 
          onClick={handleSubmit} 
          disabled={loading} 
          className="w-full bg-white text-[#152530] hover:bg-white/90 disabled:opacity-50 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md cursor-pointer select-none"
        >
          {loading ? "Creating..." : "🚀 Launch Project"}
        </button>
      </div>
    </div>
  );
};

export default CreateProject;
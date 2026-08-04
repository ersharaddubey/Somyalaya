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
      setError("Project name and category are required!");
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 rounded-2xl border backdrop-blur-md">
        <div>
          <button 
            onClick={() => navigate(-1)} 
            className="text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-1 transition"
          >
            ← Back
          </button>
          <div className="text-[10px] font-black uppercase tracking-[0.3em] mb-0.5">Workspace Setup</div>
          <h1 className="text-2xl font-black uppercase tracking-wide">Create New Project</h1>
          <p className="text-xs font-semibold uppercase tracking-wider mt-0.5">Fill in the details to get started</p>
        </div>
      </div>

      {/* Error Message Box */}
      {error && (
        <div className="p-4 rounded-xl border text-xs font-black uppercase tracking-wider shadow-lg">
          ⚠️ {error}
        </div>
      )}

      {/* Dark Glassmorphic Form Card */}
      <div className="bg-card rounded-2xl p-6 border shadow-xl backdrop-blur-sm space-y-5">
        {/* Project Name */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest mb-2">Project Name *</label>
          <input 
            type="text" 
            name="name" 
            value={form.name} 
            onChange={handleChange} 
            placeholder="e.g. My Office Interior" 
            className="w-full px-4 py-3 rounded-xl border text-xs font-bold focus:outline-none transition" 
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest mb-2">Category *</label>
          <div className="relative">
            <select 
              name="category" 
              value={form.category} 
              onChange={handleChange} 
              className="w-full px-4 py-3 rounded-xl border text-xs font-bold focus:outline-none transition appearance-none cursor-pointer"
            >
              <option value="" className="">Select category...</option>
              {categories.map(c => (
                <option key={c} value={c} className="font-semibold">{c}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[9px]">
              ▼
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest mb-2">Description</label>
          <textarea 
            name="description" 
            value={form.description} 
            onChange={handleChange} 
            rows={3} 
            placeholder="Briefly tell us about the project..." 
            className="w-full px-4 py-3 rounded-xl border text-xs font-bold focus:outline-none transition resize-none leading-relaxed" 
          />
        </div>

        {/* Budget & Deadline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest mb-2">Budget (₹)</label>
            <input 
              type="number" 
              name="budget" 
              value={form.budget} 
              onChange={handleChange} 
              placeholder="e.g. 50000" 
              className="w-full px-4 py-3 rounded-xl border text-xs font-bold focus:outline-none transition" 
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest mb-2">Deadline</label>
            <input 
              type="date" 
              name="deadline" 
              value={form.deadline} 
              onChange={handleChange} 
              className="w-full px-4 py-3 rounded-xl border text-xs font-bold focus:outline-none transition color-scheme-dark" 
              style={{ colorScheme: 'dark' }} // कैलेंडर का डिफ़ॉल्ट पॉपअप डार्क मोड में रखने के लिए
            />
          </div>
        </div>

        {/* Special Requirements */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest mb-2">Special Requirements</label>
          <textarea 
            name="requirements" 
            value={form.requirements} 
            onChange={handleChange} 
            rows={4} 
            placeholder="If there are any specific requirements, write them here..." 
            className="w-full px-4 py-3 rounded-xl border text-xs font-bold focus:outline-none transition resize-none leading-relaxed" 
          />
        </div>

        {/* Submit Button */}
        <button 
          onClick={handleSubmit} 
          disabled={loading} 
          className="w-full bg-card bg-card disabled:opacity-50 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md cursor-pointer select-none"
        >
          {loading ? "Creating..." : "🚀 Launch Project"}
        </button>
      </div>
    </div>
  );
};

export default CreateProject;
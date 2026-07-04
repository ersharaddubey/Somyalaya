import { useState } from "react";
import { useNavigate } from "react-router-dom";

const CreateProject = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", description: "", category: "", budget: "", deadline: "", requirements: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const categories = ["Interior Design", "Logo Design", "UI/UX Design", "Branding", "Architecture", "Other"];

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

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
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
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
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
         <button onClick={() => navigate(-1)} className="text-slate-500 hover:text-slate-800 text-sm mb-4 flex items-center gap-1 font-medium transition">
            ← Back
          </button>
          <h1 className="text-3xl font-bold text-slate-900">Create New Project</h1>
          <p className="text-slate-500 mt-1">Fill in the details to get started</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
          {/* Project Name */}
          <div>
            <label className="block text-slate-600 text-xs font-semibold mb-1.5 uppercase tracking-wide">Project Name *</label>
            <input
              type="text" name="name" value={form.name} onChange={handleChange}
              placeholder="e.g. My Office Interior"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 transition"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-slate-600 text-xs font-semibold mb-1.5 uppercase tracking-wide">Category *</label>
            <div className="relative">
              <select
                name="category" value={form.category} onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition appearance-none"
              >
                <option value="">Select category...</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                ▼
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-slate-600 text-xs font-semibold mb-1.5 uppercase tracking-wide">Description</label>
            <textarea
              name="description" value={form.description} onChange={handleChange}
              rows={3} placeholder="Project ke baare mein briefly batao..."
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition resize-none"
            />
          </div>

          {/* Budget & Deadline */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-600 text-xs font-semibold mb-1.5 uppercase tracking-wide">Budget (₹)</label>
              <input
                type="number" name="budget" value={form.budget} onChange={handleChange}
                placeholder="e.g. 50000"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-slate-600 text-xs font-semibold mb-1.5 uppercase tracking-wide">Deadline</label>
              <input
                type="date" name="deadline" value={form.deadline} onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition"
              />
            </div>
          </div>

          {/* Requirements */}
          <div>
            <label className="block text-slate-600 text-xs font-semibold mb-1.5 uppercase tracking-wide">Special Requirements</label>
            <textarea
              name="requirements" value={form.requirements} onChange={handleChange}
              rows={4} placeholder="Koi specific requirements hain toh yahan likho..."
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition resize-none"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-zinc-900 hover:bg-zinc-800 text-white py-3.5 rounded-xl font-medium transition disabled:opacity-50 shadow-sm"
          >
            {loading ? "Creating..." : "🚀 Create Project"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateProject;
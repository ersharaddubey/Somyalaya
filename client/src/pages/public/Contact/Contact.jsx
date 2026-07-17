import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Clock, Layers, DollarSign, Palette, Calendar } from 'lucide-react';

export default function FullPageContact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    projectScope: 'Residential',
    budgetRange: '₹5L - ₹15L',
    designTheme: 'Minimalist',
    timeline: '1-3 Months',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const scopes = ['Residential', 'Commercial', 'Modular Kitchen', 'Turnkey Studio'];
  const budgets = ['₹5L - ₹15L', '₹15L - ₹30L', '₹30L+'];
  const themes = ['Minimalist', 'Luxury Modern', 'Japandi', 'Industrial'];
  const timelines = ['Immediate', '1-3 Months', '3+ Months'];

<<<<<<< HEAD
 const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/contact`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      }
    );

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || 'Submission failed');
    }

    console.log('Saved:', await res.json());
=======
  const handleSubmit = e => {
    e.preventDefault();
    console.log('Premium Architectural Request Data:', formData);
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
    setSubmitted(true);
    setFormData({
      name: '',
      email: '',
      projectScope: 'Residential',
      budgetRange: '₹5L - ₹15L',
      designTheme: 'Minimalist',
      timeline: '1-3 Months',
      message: ''
    });
    setTimeout(() => setSubmitted(false), 4000);
<<<<<<< HEAD
  } catch (err) {
    console.error('Submission error:', err);
    alert('Something went wrong. Please try again.'); // ya koi error UI state use kar sakte ho
  }
};
=======
  };

>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
  return (
    <div className="min-h-screen bg-babyblossom text-obsidianplum flex flex-col antialiased">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-12 w-full">
          
          {/* Left Column - Contact Info */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-10">
            <div>
              <span className="inline-block text-creamypeach text-[10px] font-bold uppercase tracking-[0.3em] px-4 py-2 rounded-2xl border border-creamypeach/30 bg-white/5">
                CONNECT WITH STUDIO
              </span>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter mt-6 leading-[1.05]">
                TRANSFORMING SPACES<br />INTO REALITIES.
              </h1>
              <p className="mt-6 text-sm text-greycarmine max-w-md">
                Whether you are looking to renovate a luxury residential penthouse, sketch out custom millwork, or build a commercial workspace, let's establish your design layout.
              </p>
            </div>

            <div className="space-y-3">
              <div className="group flex items-start gap-4 p-5 rounded-3xl bg-white/5 border border-onionwhite/60 hover:border-creamypeach/40 transition-all hover:bg-white/10">
                <div className="w-9 h-9 rounded-2xl bg-creamypeach/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Mail className="w-4 h-4 text-creamypeach" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-greycarmine">DESIGN BOARD</p>
                  <p className="text-sm font-semibold mt-1 group-hover:text-creamypeach transition-colors">info@Somyalaya.com</p>
                </div>
              </div>

              <div className="group flex items-start gap-4 p-5 rounded-3xl bg-white/5 border border-onionwhite/60 hover:border-creamypeach/40 transition-all hover:bg-white/10">
                <div className="w-9 h-9 rounded-2xl bg-creamypeach/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Phone className="w-4 h-4 text-creamypeach" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-greycarmine">CONSULTATION</p>
                  <p className="text-sm font-semibold mt-1 group-hover:text-creamypeach transition-colors">+91 8922096699</p>
                </div>
              </div>

              <div className="group flex items-start gap-4 p-5 rounded-3xl bg-white/5 border border-onionwhite/60 hover:border-creamypeach/40 transition-all hover:bg-white/10">
                <div className="w-9 h-9 rounded-2xl bg-creamypeach/10 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-creamypeach" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-greycarmine">STUDIO</p>
                  <p className="text-sm font-semibold mt-1 leading-snug group-hover:text-creamypeach transition-colors">Shop No. 29, Kamani-Kurla West, Mumbai Maharashtra</p>
                </div>
              </div>

              <div className="group flex items-start gap-4 p-5 rounded-3xl bg-white/5 border border-onionwhite/60 hover:border-creamypeach/40 transition-all hover:bg-white/10">
                <div className="w-9 h-9 rounded-2xl bg-creamypeach/10 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-creamypeach" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-greycarmine">Office</p>
                  <p className="text-sm font-semibold mt-1 leading-snug group-hover:text-creamypeach transition-colors">Shop No. 10, Ritu Gardenia, F, Naigaon East, Vasai-Virar, Maharashtra 401208</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-greycarmine pl-1">
              <Clock className="w-4 h-4 text-creamypeach" />
              RESPONSE PROTOCOL: WITHIN 2 HOURS
            </div>
          </div>

          {/* Right Column - Form */}
          <div className="lg:col-span-7">
            <div className="bg-white/5 border border-onionwhite/60 backdrop-blur-xl rounded-3xl p-8 md:p-10 shadow-xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-creamypeach/5 to-transparent pointer-events-none" />

              {submitted && (
                <div className="mb-8 p-5 bg-obsidianplum/90 border border-creamypeach/30 rounded-2xl text-white flex gap-4">
                  <div className="text-2xl">✅</div>
                  <div>
                    <p className="font-bold">Brief Received Successfully</p>
                    <p className="text-sm text-white/70 mt-1">Our senior architect will contact you shortly.</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-[0.08em] text-greycarmine mb-2">CLIENT NAME</label>
                    <input type="text" required placeholder="e.g. Sharad Dubey" value={formData.name} onChange={e => setFormData({
                      ...formData,
                      name: e.target.value
                    })} className="w-full bg-white/5 border border-onionwhite/70 focus:border-creamypeach rounded-2xl px-5 py-3.5 text-sm placeholder:text-greycarmine focus:outline-none transition" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-[0.08em] text-greycarmine mb-2">EMAIL IDENTITY</label>
                    <input type="email" required placeholder="sharad@example.com" value={formData.email} onChange={e => setFormData({
                      ...formData,
                      email: e.target.value
                    })} className="w-full bg-white/5 border border-onionwhite/70 focus:border-creamypeach rounded-2xl px-5 py-3.5 text-sm placeholder:text-greycarmine focus:outline-none transition" />
                  </div>
                </div>

                {/* Spatial Scope */}
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.08em] text-greycarmine mb-3">
                    <Layers size={14} /> SPATIAL SCOPE / PROJECT TYPE
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {scopes.map(scope => {
                      const isSelected = formData.projectScope === scope;
                      return (
                        <button type="button" key={scope} onClick={() => setFormData({
                          ...formData,
                          projectScope: scope
                        })} className={`py-3 px-3 rounded-2xl text-xs font-semibold border transition-all flex items-center justify-between gap-2 text-left ${isSelected ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white/5 border-onionwhite/70 text-greycarmine hover:border-creamypeach/50 hover:text-obsidianplum'}`}>
                          <span>{scope}</span>
                          <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 text-[9px] ${isSelected ? 'border-white bg-white/20' : 'border-greycarmine/40'}`}>
                            {isSelected && '✓'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Aesthetic Theme */}
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.08em] text-greycarmine mb-3">
                    <Palette size={14} /> VISUAL MOOD / AESTHETIC THEME
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {themes.map(theme => {
                      const isSelected = formData.designTheme === theme;
                      return (
                        <button type="button" key={theme} onClick={() => setFormData({
                          ...formData,
                          designTheme: theme
                        })} className={`py-3 px-3 rounded-2xl text-xs font-semibold border transition-all flex items-center justify-between gap-2 text-left ${isSelected ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white/5 border-onionwhite/70 text-greycarmine hover:border-creamypeach/50 hover:text-obsidianplum'}`}>
                          <span>{theme}</span>
                          <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 text-[9px] ${isSelected ? 'border-white bg-white/20' : 'border-greycarmine/40'}`}>
                            {isSelected && '✓'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Capital Range */}
                <div className="grid grid-cols-1 sm:grid-cols-1 gap-6">
                  <div>
                    <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.08em] text-greycarmine mb-3">
                      <DollarSign size={14} /> CAPITAL RANGE
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {budgets.map(b => {
                        const isSelected = formData.budgetRange === b;
                        return (
                          <button type="button" key={b} onClick={() => setFormData({
                            ...formData,
                            budgetRange: b
                          })} className={`py-3 px-3 rounded-2xl text-[11px] font-semibold border transition-all flex items-center justify-between gap-1 text-left ${isSelected ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white/5 border-onionwhite/70 text-greycarmine hover:border-creamypeach/50 hover:text-obsidianplum'}`}>
                            <span>{b}</span>
                            <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 text-[9px] ${isSelected ? 'border-white bg-white/20' : 'border-greycarmine/40'}`}>
                              {isSelected && '✓'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Delivery Target */}
                <div className="grid grid-cols-1 sm:grid-cols-1 gap-6">
                  <div>
                    <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.08em] text-greycarmine mb-3">
                      <Calendar size={14} /> DELIVERY TARGET
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {timelines.map(t => {
                        const isSelected = formData.timeline === t;
                        return (
                          <button type="button" key={t} onClick={() => setFormData({
                            ...formData,
                            timeline: t
                          })} className={`py-3 px-3 rounded-2xl text-[11px] font-semibold border transition-all flex items-center justify-between gap-1 text-left ${isSelected ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white/5 border-onionwhite/70 text-greycarmine hover:border-creamypeach/50 hover:text-obsidianplum'}`}>
                            <span>{t}</span>
                            <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 text-[9px] ${isSelected ? 'border-white bg-white/20' : 'border-greycarmine/40'}`}>
                              {isSelected && '✓'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-[0.08em] text-greycarmine mb-3">PROJECT BRIEF & BLUEPRINT NOTES</label>
                  <textarea rows="4" required placeholder="Elaborate on site dimensions, key design hurdles, specific color preferences, or structural layouts..." value={formData.message} onChange={e => setFormData({
                    ...formData,
                    message: e.target.value
                  })} className="w-full bg-white/5 border border-onionwhite/70 focus:border-creamypeach rounded-3xl px-5 py-4 text-sm placeholder:text-greycarmine focus:outline-none resize-none" />
                </div>

                <button type="submit" className="w-full bg-obsidianplum hover:bg-creamypeach text-white py-4 rounded-2xl font-bold text-sm uppercase tracking-widest transition-all active:scale-[0.985] flex items-center justify-center gap-2 shadow-lg">
                  INITIALIZE BRIEF CONSULTATION
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
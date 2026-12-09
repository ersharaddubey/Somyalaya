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
    } catch (err) {
      console.error('Submission error:', err);
      alert('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col antialiased bg-paper text-ink">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-24 lg:py-28 flex-grow">
        
        {/* Responsive Grid System */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start w-full">
          
          {/* Left Column - Contact Info */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-8 md:space-y-10">
            <div>
              <span className="inline-block text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.3em] px-4 py-2 rounded-2xl border bg-surface">
                CONNECT WITH STUDIO
              </span>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tighter mt-4 md:mt-6 leading-[1.1] sm:leading-[1.05]">
                TRANSFORMING SPACES<br className="hidden sm:inline" /> INTO REALITIES.
              </h1>
              <p className="mt-4 md:mt-6 text-sm max-w-md leading-relaxed">
                Whether you are looking to renovate a luxury residential penthouse, sketch out custom millwork, or build a commercial workspace, let's establish your design layout.
              </p>
            </div>

            {/* Info Cards Grid - Stacked on Mobile, Clean Grid/Flex on Desktop */}
            <div className="space-y-3">
              <div className="group flex items-start gap-4 p-4 sm:p-5 rounded-3xl bg-surface text-ink border border-line shadow-sm transition-all hover:border-brand hover:shadow-md">
                <div className="w-9 h-9 rounded-2xl bg-brand-soft text-brand flex items-center justify-center shrink-0 mt-0.5">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest">DESIGN BOARD</p>
                  <p className="text-sm font-semibold mt-1 transition-colors break-words">info@Somyalaya.com</p>
                </div>
              </div>

              <div className="group flex items-start gap-4 p-4 sm:p-5 rounded-3xl bg-surface border transition-all bg-surface">
                <div className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 mt-0.5">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest">CONSULTATION</p>
                  <p className="text-sm font-semibold mt-1 transition-colors">+91 8922096699</p>
                </div>
              </div>
              <div className="group flex items-start gap-4 p-4 sm:p-5 rounded-3xl bg-surface border transition-all bg-surface">
                <div className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 mt-0.5">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest">CONSULTATION</p>
                  <p className="text-sm font-semibold mt-1 transition-colors">+1 (917)9094940</p>
                </div>
              </div>
              
              <div className="group flex items-start gap-4 p-4 sm:p-5 rounded-3xl bg-surface border transition-all bg-surface">
                <div className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest">STUDIO</p>
                  <p className="text-sm font-semibold mt-1 leading-snug transition-colors">Shop No. 29, Kamani-Kurla West, Mumbai Maharashtra</p>
                </div>
              </div>

              <div className="group flex items-start gap-4 p-4 sm:p-5 rounded-3xl bg-surface border transition-all bg-surface">
                <div className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest">Office</p>
                  <p className="text-sm font-semibold mt-1 leading-snug transition-colors">Shop No. 10, Ritu Gardenia, F, Naigaon East, Vasai-Virar, Maharashtra 401208</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[11px] sm:text-xs font-bold uppercase tracking-widest pl-1">
              <Clock className="w-4 h-4 shrink-0" />
              RESPONSE PROTOCOL: WITHIN 2 HOURS
            </div>
          </div>

          {/* Right Column - Form Container */}
          <div className="lg:col-span-7 w-full">
            <div className="sy-surface p-5 sm:p-8 md:p-10 relative overflow-hidden">
              

              {submitted && (
                <div className="mb-6 p-4 border rounded-2xl flex gap-3 sm:gap-4 items-start">
                  <span className="text-xl shrink-0">✅</span>
                  <div>
                    <p className="font-bold text-sm sm:text-base">Brief Received Successfully</p>
                    <p className="text-xs sm:text-sm mt-0.5">Our senior architect will contact you shortly.</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
                
                {/* Name & Email Field Wrapper */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-[0.08em] mb-2">CLIENT NAME</label>
                    <input type="text" required placeholder="e.g. Sharad Dubey" value={formData.name} onChange={e => setFormData({
                      ...formData,
                      name: e.target.value
                    })} className="w-full bg-surface text-ink placeholder:text-muted border border-line rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-brand transition" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-[0.08em] mb-2">EMAIL IDENTITY</label>
                    <input type="email" required placeholder="sharad@example.com" value={formData.email} onChange={e => setFormData({
                      ...formData,
                      email: e.target.value
                    })} className="w-full bg-surface border rounded-2xl px-4 py-3 text-sm focus:outline-none transition" />
                  </div>
                </div>

                {/* Spatial Scope Grid */}
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.08em] mb-3">
                    <Layers size={14} /> SPATIAL SCOPE / PROJECT TYPE
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {scopes.map(scope => {
                      const isSelected = formData.projectScope === scope;
                      return (
                        <button type="button" key={scope} onClick={() => setFormData({
                          ...formData,
                          projectScope: scope
                        })} className={`py-3 px-2.5 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-semibold border transition-all flex items-center justify-between gap-2 text-left ${isSelected ? 'bg-brand-soft border-brand text-brand shadow-sm' : 'bg-surface border-line text-muted hover:bg-surface-soft hover:text-ink'}`}>
                          <span className="truncate">{scope}</span>
                          <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 text-[8px] ${isSelected ? 'border-brand bg-brand text-surface' : 'border-line text-muted'}`}>
                            {isSelected && '✓'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Aesthetic Theme Grid */}
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.08em] mb-3">
                    <Palette size={14} /> VISUAL MOOD / AESTHETIC THEME
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {themes.map(theme => {
                      const isSelected = formData.designTheme === theme;
                      return (
                        <button type="button" key={theme} onClick={() => setFormData({
                          ...formData,
                          designTheme: theme
                        })} className={`py-3 px-2.5 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-semibold border transition-all flex items-center justify-between gap-2 text-left ${isSelected ? 'bg-surface   shadow-md' : 'bg-surface    '}`}>
                          <span className="truncate">{theme}</span>
                          <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 text-[8px] ${isSelected ? ' bg-surface' : ''}`}>
                            {isSelected && '✓'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Capital Range Grid */}
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.08em] mb-3">
                    <DollarSign size={14} /> CAPITAL RANGE
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {budgets.map(b => {
                      const isSelected = formData.budgetRange === b;
                      return (
                        <button type="button" key={b} onClick={() => setFormData({
                          ...formData,
                          budgetRange: b
                        })} className={`py-3 px-3 rounded-2xl text-[11px] font-semibold border transition-all flex items-center justify-between gap-1 text-left ${isSelected ? 'bg-surface   shadow-md' : 'bg-surface    '}`}>
                          <span>{b}</span>
                          <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 text-[8px] ${isSelected ? ' bg-surface' : ''}`}>
                            {isSelected && '✓'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Delivery Target Grid */}
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.08em] mb-3">
                    <Calendar size={14} /> DELIVERY TARGET
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {timelines.map(t => {
                      const isSelected = formData.timeline === t;
                      return (
                        <button type="button" key={t} onClick={() => setFormData({
                          ...formData,
                          timeline: t
                        })} className={`py-3 px-3 rounded-2xl text-[11px] font-semibold border transition-all flex items-center justify-between gap-1 text-left ${isSelected ? 'bg-surface   shadow-md' : 'bg-surface    '}`}>
                          <span>{t}</span>
                          <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 text-[8px] ${isSelected ? ' bg-surface' : ''}`}>
                            {isSelected && '✓'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Textarea Notes */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-[0.08em] mb-3">PROJECT BRIEF & BLUEPRINT NOTES</label>
                  <textarea rows="4" required placeholder="Elaborate on site dimensions, key design hurdles, specific color preferences, or structural layouts..." value={formData.message} onChange={e => setFormData({
                    ...formData,
                    message: e.target.value
                  })} className="w-full bg-surface text-ink placeholder:text-muted border border-line rounded-3xl px-4 py-3.5 text-sm focus:outline-none focus:border-brand resize-none" />
                </div>

                {/* CTA Button */}
                <button type="submit" className="sy-button-primary w-full py-4 rounded-2xl text-xs sm:text-sm uppercase tracking-widest active:scale-[0.985] flex items-center justify-center gap-2">
                  INITIALIZE BRIEF CONSULTATION
                  <Send className="w-4 h-4 shrink-0" />
                </button>
              </form>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}

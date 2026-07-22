import { useState } from 'react';
import { X, Send } from 'lucide-react';
export default function TestimonialForm({
  isOpen,
  onClose,
  onSubmit
}) {
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  if (!isOpen) return null;
  const handleSubmit = e => {
    if (e) e.preventDefault();
    if (!text.trim()) return;
    onSubmit({
      clientName: name.trim() || 'Anonymous Client',
      text: text.trim()
    });
    setName('');
    setText('');
    onClose();
  };
  return <form onSubmit={handleSubmit} className="mx-4 my-3 border rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-widest">
          Add Testimonial
        </h4>
        <button type="button" onClick={onClose} className="transition">
          <X size={14} />
        </button>
      </div>

      <input type="text" placeholder="Your name (optional)" value={name} onChange={e => setName(e.target.value)} className="w-full text-xs border rounded-lg px-3 py-2 outline-none font-medium" />

      <textarea placeholder="Share your experience with this project..." value={text} onChange={e => setText(e.target.value)} rows={3} required className="w-full text-xs border rounded-lg px-3 py-2 outline-none resize-none" />

      <button type="submit" className="w-full text-xs font-bold uppercase tracking-wider py-2.5 rounded-lg flex items-center justify-center gap-2 transition">
        <Send size={12} /> Submit Testimonial
      </button>
    </form>;
}

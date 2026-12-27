import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import API from '../../../api/axios';

const box = 'bg-surface text-ink p-6 rounded-xl border border-line shadow-sm space-y-3';
const field = 'w-full border border-line rounded-lg px-3 py-2 text-sm bg-surface';

export default function ProfileExtras({ id, name }) {
  const user = useSelector(s => s.auth.user);
  const [data, setData] = useState({ reviews: [], count: 0, average: 0 });
  const [inquiry, setInquiry] = useState({ name: '', phone: '', message: '' });
  const [review, setReview] = useState({ rating: 5, text: '' });
  const [note, setNote] = useState({});
  const [busy, setBusy] = useState('');

  useEffect(() => {
    API.get(`/growth/designers/${id}/reviews`).then(r => setData(r.data)).catch(() => {});
    const key = `viewed-${id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch { /* storage blocked: count the view anyway */ }
    API.post(`/growth/designers/${id}/view`).catch(() => {});
  }, [id]);

  const send = async (kind, body, done, after) => {
    setBusy(kind);
    try {
      await API.post(`/growth/designers/${id}/${kind}`, body);
      setNote({ [kind]: done });
      after();
    } catch (err) {
      setNote({ [kind]: err.response?.data?.message || err.response?.data?.error || 'Could not send. Try again.' });
    }
    setBusy('');
  };
  const set = key => e => setInquiry({ ...inquiry, [key]: e.target.value });

  return <>
    <form className={box} onSubmit={e => { e.preventDefault(); send('inquiry', inquiry, 'Inquiry sent. The designer will contact you.', () => setInquiry({ name: '', phone: '', message: '' })); }}>
      <h3 className="text-base font-semibold">Send an inquiry to {name}</h3>
      <input className={field} required maxLength={80} placeholder="Your name" aria-label="Your name" value={inquiry.name} onChange={set('name')} />
      <input className={field} required type="tel" maxLength={15} placeholder="Phone number" aria-label="Phone number" value={inquiry.phone} onChange={set('phone')} />
      <textarea className={field} rows={3} maxLength={1000} placeholder="Tell us about your space" aria-label="Message" value={inquiry.message} onChange={set('message')} />
      <p className="text-xs text-muted">Your name and number will be shared with this designer.</p>
      <button disabled={busy === 'inquiry'} className="sy-button-primary px-6 py-2.5 text-xs rounded-full">Send inquiry</button>
      {note.inquiry && <p role="status" className="text-sm">{note.inquiry}</p>}
    </form>

    <section className={box}>
      <h3 className="text-base font-semibold">Customer reviews {data.count > 0 && `(${data.average} out of 5, ${data.count})`}</h3>
      {data.count === 0 && <p className="text-sm text-muted">No reviews yet.</p>}
      {data.reviews.map(r => <div key={r._id} className="border-t border-line pt-3">
        <p className="text-sm text-accent" aria-label={`${r.rating} out of 5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
        <p className="text-sm">{r.text}</p>
        <p className="text-xs text-muted">{r.name}</p>
      </div>)}
      {user?.role === 'customer' ? <form className="space-y-3 border-t border-line pt-3" onSubmit={e => { e.preventDefault(); send('reviews', review, 'Review sent. It will appear after approval.', () => setReview({ rating: 5, text: '' })); }}>
        <select className={field} aria-label="Rating" value={review.rating} onChange={e => setReview({ ...review, rating: Number(e.target.value) })}>
          {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} star{n > 1 && 's'}</option>)}
        </select>
        <textarea className={field} required minLength={10} maxLength={1000} rows={3} placeholder="How was your experience?" aria-label="Review" value={review.text} onChange={e => setReview({ ...review, text: e.target.value })} />
        <button disabled={busy === 'reviews'} className="sy-button-secondary px-6 py-2.5 text-xs rounded-full">Send review</button>
        {note.reviews && <p role="status" className="text-sm">{note.reviews}</p>}
      </form> : !user && <p className="text-sm"><Link to="/login" className="text-brand underline">Log in as a customer</Link> to write a review.</p>}
    </section>
  </>;
}

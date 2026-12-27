import { useEffect, useState } from 'react';
import API from '../../../api/axios';
import { optimizeImage } from '../../../utils/media';

const EMPTY = { source: 'project', license: '', alt: '', tags: '', isIndian: true };
const field = 'border rounded-lg px-3 py-2 text-sm bg-surface';

export default function ImageCatalog() {
  const [images, setImages] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const fail = err => setNote(err.response?.data?.message || err.response?.data?.error || 'Request failed. Try again.');

  useEffect(() => {
    API.get('/admin/images', { params: { page } }).then(r => setImages(r.data.data)).catch(fail);
  }, [page, version]);

  const add = async e => {
    e.preventDefault();
    const formEl = e.currentTarget;
    setBusy(true);
    try {
      const body = new FormData();
      body.append('image', file);
      const { data } = await API.post('/upload/single', body);
      const { tags, ...rest } = form;
      await API.post('/admin/images', { ...rest, url: data.url, queries: tags.split(',').map(t => t.trim()).filter(Boolean) });
      setForm(EMPTY);
      setFile(null);
      formEl.reset();
      setNote('Image added.');
      setVersion(v => v + 1);
    } catch (err) { fail(err); }
    setBusy(false);
  };
  const toggle = img => API.patch(`/admin/images/${img._id}`, { status: img.status === 'hidden' ? 'approved' : 'hidden' })
    .then(() => setVersion(v => v + 1)).catch(fail);
  const set = key => e => setForm({ ...form, [key]: e.target.value });

  return <div className="space-y-6">
    <h2 className="text-xl font-bold">Image catalog</h2>
    <form onSubmit={add} className="bg-surface border rounded-xl p-4 grid md:grid-cols-2 gap-3">
      <input type="file" required accept="image/jpeg,image/png,image/webp" aria-label="Image file" onChange={e => setFile(e.target.files[0])} />
      <select className={field} aria-label="Source" value={form.source} onChange={set('source')}>
        <option value="project">Our own project</option>
        <option value="licensed">Licensed image</option>
      </select>
      <input className={field} required placeholder="Search tags, comma separated (living room, kitchen)" aria-label="Search tags" value={form.tags} onChange={set('tags')} />
      <input className={field} required placeholder="Licence or permission" aria-label="Licence" value={form.license} onChange={set('license')} />
      <input className={field} placeholder="Description" aria-label="Description" value={form.alt} onChange={set('alt')} />
      <label className="text-sm flex items-center gap-2"><input type="checkbox" checked={form.isIndian} onChange={e => setForm({ ...form, isIndian: e.target.checked })} /> Indian interior</label>
      <button disabled={busy} className="sy-button-primary px-5 py-2.5 text-xs">{busy ? 'Adding…' : 'Add image'}</button>
    </form>
    {note && <p role="status">{note}</p>}
    <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {images.map(img => <li key={img._id} className="bg-surface border rounded-xl overflow-hidden">
        <img src={optimizeImage(img.thumbUrl || img.url, 400)} alt={img.alt} loading="lazy" className={`w-full aspect-[4/3] object-cover ${img.status === 'hidden' ? 'opacity-30' : ''}`} />
        <div className="p-2 flex justify-between items-center gap-2 text-xs">
          <span>{img.source}</span>
          <button onClick={() => toggle(img)} className="underline">{img.status === 'hidden' ? 'Show' : 'Hide'}</button>
        </div>
      </li>)}
    </ul>
    <div className="flex gap-3">
      <button disabled={page === 1} onClick={() => setPage(page - 1)} className="sy-button-secondary px-4 py-2 text-xs disabled:opacity-40">Previous</button>
      <button disabled={images.length < 50} onClick={() => setPage(page + 1)} className="sy-button-secondary px-4 py-2 text-xs disabled:opacity-40">Next</button>
    </div>
  </div>;
}

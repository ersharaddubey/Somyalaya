import { useState, useRef } from 'react';
import axios from 'axios';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const ImageUpload = ({
  mode = 'single',
  fieldName = 'image',
  fields = [],
  accept = 'image/*',
  onSuccess,
  onError,
  label = 'Image Upload karo',
  previewUrl = null,
  className = '',
  disabled = false
}) => {
  const [previews, setPreviews] = useState(previewUrl ? [previewUrl] : []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inputRefs = useRef({});
  const extractUrl = fileObj => fileObj?.secure_url || fileObj?.url || fileObj?.path || '';
  const handleSingle = async e => {
    const file = e.target.files[0];
    if (!file) return;
    setPreviews([URL.createObjectURL(file)]);
    setError(null);
    const formData = new FormData();
    formData.append(fieldName, file);
    try {
      setLoading(true);
      const {
          data
        } = await axios.post(`${BASE_URL}/api/upload/single`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });
      console.log('Single upload response:', data);
      if (data.success) {
        const url = extractUrl(data);
        onSuccess?.({
          url,
          public_id: data.public_id
        });
      } else {
        throw new Error(data.message || 'Upload failed');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Upload failed';
      setError(msg);
      onError?.(msg);
    } finally {
      setLoading(false);
    }
  };
  const handleMultiple = async e => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setPreviews(files.map(f => URL.createObjectURL(f)));
    setError(null);
    const formData = new FormData();
    files.forEach(f => formData.append(fieldName, f));
    try {
      setLoading(true);
     const {
        data
      } = await axios.post(`${BASE_URL}/api/upload/multiple`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      console.log('Multiple upload response:', data);
      if (data.success) {
        const normalizedFiles = (data.files || []).map(f => ({
          url: extractUrl(f),
          public_id: f.public_id || f.filename || ''
        })).filter(f => f.url);
        console.log('Normalized file URLs:', normalizedFiles);
        onSuccess?.({
          files: normalizedFiles
        });
      } else {
        throw new Error(data.message || 'Upload failed');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Upload failed';
      setError(msg);
      onError?.(msg);
    } finally {
      setLoading(false);
    }
  };
  const handleFields = async () => {
    const formData = new FormData();
    let hasFiles = false;
    fields.forEach(({
      name,
      maxCount
    }) => {
      const input = inputRefs.current[name];
      if (!input?.files?.length) return;
      Array.from(input.files).slice(0, maxCount).forEach(f => formData.append(name, f));
      hasFiles = true;
    });
    if (!hasFiles) return;
    setError(null);
    try {
      setLoading(true);
      const {
          data
        } = await axios.post(`${BASE_URL}/api/upload/fields`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
});
      console.log('Fields upload response:', data);
      if (data.success) onSuccess?.(data.result);else throw new Error(data.message || 'Upload failed');
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Upload failed';
      setError(msg);
      onError?.(msg);
    } finally {
      setLoading(false);
    }
  };
  return <div className={`space-y-2 ${className}`}>
      {label && <p className="text-xs font-semibold text-greycarmine uppercase tracking-wider">{label}</p>}

      {mode === 'single' && <input type="file" accept={accept} onChange={handleSingle} disabled={loading || disabled} className="w-full text-sm text-greycarmine file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-obsidianplum file:text-white hover:file:bg-onionwhite cursor-pointer" />}

      {mode === 'multiple' && <input type="file" accept={accept} multiple onChange={handleMultiple} disabled={loading || disabled} className="w-full text-sm text-greycarmine file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-obsidianplum file:text-white hover:file:bg-onionwhite cursor-pointer" />}

      {mode === 'fields' && <div className="space-y-3">
          {fields.map(({
        name,
        maxCount,
        label: fieldLabel
      }) => <div key={name}>
              <label className="text-xs text-greycarmine block mb-1">{fieldLabel || name}</label>
              <input type="file" accept={accept} multiple={maxCount > 1} ref={el => inputRefs.current[name] = el} className="w-full text-sm text-greycarmine file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-obsidianplum file:text-white hover:file:bg-onionwhite cursor-pointer" />
            </div>)}
          <button onClick={handleFields} disabled={loading} className="px-5 py-2.5 bg-obsidianplum text-white rounded-xl text-sm font-medium hover:bg-onionwhite transition disabled:opacity-50">
            {loading ? 'Uploading...' : 'Upload karo'}
          </button>
        </div>}

      {loading && <div className="flex items-center gap-2 text-xs text-greycarmine">
          <div className="w-3 h-3 border-2 border-obsidianplum border-t-transparent rounded-full animate-spin" />
          Uploading...
        </div>}

      {error && <p className="text-xs text-red-500 font-medium">❌ {error}</p>}

      {previews.length > 0 && <div className="flex flex-wrap gap-2 mt-2">
          {previews.map((src, i) => <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden border border-onionwhite shadow-sm">
              <img src={src} alt={`preview-${i}`} className="w-full h-full object-cover" />
              <button onClick={() => setPreviews(p => p.filter((_, idx) => idx !== i))} className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">✕</button>
            </div>)}
        </div>}
    </div>;
};
export default ImageUpload;

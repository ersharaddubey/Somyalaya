const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

// Ask the CDN for a right-sized, modern-format copy. Other URLs pass through.
export const optimizeImage = (url, width = 1200) => {
  if (!url) return url;
  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/')) {
    return url.includes('/upload/f_auto')
      ? url
      : url.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_limit,w_${width}/`);
  }
  if (url.startsWith('https://images.unsplash.com/')) {
    const next = new URL(url); // keeps ixid, which Unsplash requires
    next.searchParams.set('w', String(width));
    next.searchParams.set('q', '75');
    next.searchParams.set('auto', 'format');
    return next.toString();
  }
  return url;
};

// Turns a stored path ("/uploads/x.jpg") or absolute URL into a usable src.
export const mediaUrl = (path, width) => {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/.test(path)) return optimizeImage(path, width);
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
};

// Lets the browser pick a size that fits the screen (Cloudinary and Unsplash only).
export const srcSetFor = (url, widths = [480, 800, 1200, 1600]) =>
  url && /res\.cloudinary\.com|images\.unsplash\.com/.test(url) && !url.includes('/upload/f_auto')
    ? widths.map(w => `${optimizeImage(url, w)} ${w}w`).join(', ')
    : undefined;

import { optimizeImage } from '../utils/media';
// ✅ Corrected code:
const BASE_URL = import.meta.env.VITE_API_URL || ''; // Hardcoded localhost remove kar diya

export const fetchUnsplashImages = async (query, perPage = 8) => {
  try {
    const params = new URLSearchParams({
      query: `Indian ${query} luxury interior`,
      perPage: String(perPage)
    });
    
    // BASE_URL empty hone par yeh relative path `/api/unsplash/...` se call karega (Same Origin)
    const res = await fetch(`${BASE_URL}/api/unsplash/search?${params}`);
    
    if (!res.ok) throw new Error(`Backend returned ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.results)) return [];
    
    return data.results.map(img => ({
      _id: img.id,
      title: img.alt_description ? img.alt_description.toUpperCase() : query.toUpperCase(),
      image: optimizeImage(img.urls?.regular || img.urls?.small || '', 900),
      look: img.tags?.[0]?.title || 'Premium Finish',
      subCategory: query,
      description: `Curated interior imagery for ${query}. Photo by ${img.user?.name || 'Unknown'}.`
    }));
  } catch (err) {
    console.warn('Unsplash fetch failed (backend proxy):', err.message);
    return [];
  }
};

export const CATEGORIES_DATA = {
  'Living':           ['Kitchen Design', 'Primary Suite', 'Living Area', 'Bath & Wellness', 'Dining', 'Guest Suite', 'Youth Spaces'],
  'Organisation':     ['Wardrobe Systems', 'Display & Serving', 'Bar & Lounge', 'Sink & Fixture', 'Space Optimisation', 'Focus Studio', 'Entry Portal'],
  'Materiality':      ['Wall Architecture', 'Colour & Paint', 'Surface Coverings', 'Flooring', 'Tile & Stone', 'Ceiling Volume', 'Media Console'],
  'Details':          ['Meditation Nook', 'Study & Library', 'Light & Glass', 'Doors & Passage', 'Ascent Stair', 'Terrace Living', 'Signature Projects'],
  'Custom Furniture': ['Bespoke Artifacts', 'Fixed Woodwork', 'Loose Furniture Layout'],
  'Other':            ['Space Planning', 'Lighting Design', '3D Visualization & Rendering', 'Sustainable Design'],
};

export const SERVICES_LIST = [
  'Full Turnkey Interiors', '3D Visualization & Rendering', 'Space Planning',
  'Luxury Residential Design', 'Modular Kitchen & Wardrobe', 'Lighting Design',
  'Bathroom & Vanity Design', 'Commercial Interiors', 'Project Management', 'Sustainable Design',
];

export const EMPTY_FORM = {
  category: '', subCategory: '', services: [], description: '',
  isFeatured: false, faqs: [],
};

export const parseServices = (services) => {
  if (!services) return [];
  if (Array.isArray(services)) return services;
  return services.split(',').map(s => s.trim()).filter(Boolean);
};

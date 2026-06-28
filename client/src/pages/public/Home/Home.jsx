import React, { useState, useEffect } from 'react';
import { Sofa, Layers, Component, Sliders } from 'lucide-react';
import HeroSlider from '../../../components/public/Home/HeroSlider';
import PaletteStaging from '../../../components/public/Home/PaletteStaging';
import ProductGridSlider from '../../../components/public/Home/ProductGridSlider';
import CategorySlider from '../../../components/public/Home/CategorySlider';
import BlueprintSequence from '../../../components/public/Home/BlueprintSequence';
import PortfolioSlider from "../../../components/public/Home/PortfolioSlider";
import { fetchUnsplashImages } from '../../../services/unsplashService';

const CATEGORIES = [
  { key: 'Living',       query: 'luxury living room interior',       slug: 'living-room',  icon: Sofa },
  { key: 'Organisation', query: 'modular kitchen wardrobe interior',  slug: 'organisation', icon: Layers },
  { key: 'Materiality',  query: 'interior wall texture materiality',  slug: 'materiality',  icon: Component },
  { key: 'Details',      query: 'interior design details staircase',  slug: 'details',      icon: Sliders },
];

const Home = () => {
  const [showcases, setShowcases] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const results = await Promise.all(
          CATEGORIES.map(cat => fetchUnsplashImages(cat.query, 6))
        );
        const updated = {};
        CATEGORIES.forEach((cat, idx) => {
          updated[cat.key] = results[idx].map((img, i) => ({
            _id: `${cat.key}-${i}`,
            title: img.title || cat.key,
            type: img.look || 'Premium Finish',
            image: img.image,
            category: cat.key,
            description: img.description || '',
          }));
        });
        setShowcases(updated);
      } catch (err) {
        console.warn('Home Unsplash fetch failed:', err.message);
        setShowcases({ Living: [], Organisation: [], Materiality: [], Details: [] });
      }
    };
    fetchAll();
  }, []);

  const isLoading = showcases === null;

  return (
    <div className="text-obsidianplum bg-babyblossom overflow-x-hidden selection:bg-creamypeach selection:text-creamypeach">
      <HeroSlider />
      <CategorySlider />
      <PortfolioSlider />

      <div className="space-y-4 my-8">
        {CATEGORIES.map(cat => {
          const Icon = cat.icon;
          return (
            <ProductGridSlider
              key={cat.key}
              sectionTitle={cat.key}
              categorySlug={cat.slug}
              showcases={isLoading ? [] : (showcases[cat.key] || [])}
              externalLoading={isLoading}
              icon={<Icon className="w-5 h-5 inline-block mr-2 text-gray-700" />}
            />
          );
        })}
      </div>

      <PaletteStaging />
      <BlueprintSequence />

      <style dangerouslySetInnerHTML={{
        __html: `
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `
      }} />
    </div>
  );
};

export default Home;
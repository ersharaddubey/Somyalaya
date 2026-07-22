import React, { useState, useEffect } from 'react';
import { Sofa, Layers, Component, Sliders } from 'lucide-react';
import HeroSlider from '../../../components/public/Home/HeroSlider';
import PaletteStaging from '../../../components/public/Home/PaletteStaging';
import ProductGridSlider from '../../../components/public/Home/ProductGridSlider';
import CategorySlider from '../../../components/public/Home/CategorySlider';
import BlueprintSequence from '../../../components/public/Home/BlueprintSequence';
import PortfolioSlider from "../../../components/public/Home/PortfolioSlider";
import { fetchUnsplashImages } from '../../../services/unsplashService';
import SEO from '../../../components/common/SEO';
import FAQAccordion from '../../../components/common/FAQAccordion';
const CATEGORIES = [{
  key: 'Living',
  query: 'luxury living room interior',
  slug: 'living-room',
  icon: Sofa
}, {
  key: 'Organisation',
  query: 'modular kitchen wardrobe interior',
  slug: 'organisation',
  icon: Layers
}, {
  key: 'Materiality',
  query: 'interior wall texture materiality',
  slug: 'materiality',
  icon: Component
}, {
  key: 'Details',
  query: 'interior design details staircase',
  slug: 'details',
  icon: Sliders
}];
const Home = () => {
  // Draft FAQ copy — questions are safe to publish as-is, but review/edit the
  // answers before shipping (turnaround times, city coverage, and process
  // details should be confirmed against actual current business practice).
  const HOME_FAQ = [
    {
      question: 'How long does an interior design project take?',
      answer: 'Timelines vary by project scope — a single room typically takes a few weeks from concept to execution, while full home or commercial interiors can take longer. Your assigned designer will share a specific timeline after the initial consultation.',
    },
    {
      question: 'Does Somyalaya work across India, or only in specific cities?',
      answer: 'Somyalaya connects customers with designers across multiple Indian cities. Check the Network page for current city-wise availability, or reach out and we\'ll confirm coverage for your location.',
    },
    {
      question: 'Can I book a design consultation online?',
      answer: 'Yes — you can request a quote or consultation directly from the website, and our team will get in touch to schedule the next steps.',
    },
    {
      question: 'What is the Blueprint service?',
      answer: 'Blueprint is Somyalaya\'s design planning tool that helps you explore curated interior concepts by room type before committing to a designer, so you can walk into your consultation with a clear sense of direction.',
    },
  ];

  const [showcases, setShowcases] = useState(null);
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const results = await Promise.all(CATEGORIES.map(cat => fetchUnsplashImages(cat.query, 6)));
        const updated = {};
        CATEGORIES.forEach((cat, idx) => {
          updated[cat.key] = results[idx].map((img, i) => ({
            _id: `${cat.key}-${i}`,
            title: img.title || cat.key,
            type: img.look || 'Premium Finish',
            image: img.image,
            category: cat.key,
            description: img.description || ''
          }));
        });
        setShowcases(updated);
      } catch (err) {
        console.warn('Home Unsplash fetch failed:', err.message);
        setShowcases({
          Living: [],
          Organisation: [],
          Materiality: [],
          Details: []
        });
      }
    };
    fetchAll();
  }, []);
  const isLoading = showcases === null;
  return <div className="overflow-x-hidden">
      <SEO
        schemaOnly
        faq={HOME_FAQ}
        customSchema={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Somyalaya",
          url: "https://www.somyalaya.com/",
          potentialAction: {
            "@type": "SearchAction",
            target: "https://www.somyalaya.com/decor-store?q={search_term_string}",
            "query-input": "required name=search_term_string"
          }
        }}
      />
      <HeroSlider />
      <CategorySlider />
      <PortfolioSlider />

      <div className="space-y-4 my-8">
        {CATEGORIES.map(cat => {
        const Icon = cat.icon;
        return <ProductGridSlider key={cat.key} sectionTitle={cat.key} categorySlug={cat.slug} showcases={isLoading ? [] : showcases[cat.key] || []} externalLoading={isLoading} icon={<Icon className="w-5 h-5 inline-block mr-2" />} />;
      })}
      </div>

      <PaletteStaging />
      <BlueprintSequence />

      <FAQAccordion items={HOME_FAQ} dark={false} />

      <style dangerouslySetInnerHTML={{
      __html: `
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `
    }} />
    </div>;
};
export default Home;

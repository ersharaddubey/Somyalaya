import React, { useState } from 'react';
import { Sofa, Layers, Component, Sliders } from 'lucide-react';
import HeroSlider from '../../../components/public/Home/HeroSlider';
import PaletteStaging from '../../../components/public/Home/PaletteStaging';
import ProductGridSlider from '../../../components/public/Home/ProductGridSlider';
import CategorySlider from '../../../components/public/Home/CategorySlider';
import BlueprintSequence from '../../../components/public/Home/BlueprintSequence';
import PortfolioSlider from "../../../components/public/Home/PortfolioSlider";
const DEFAULT_SHOWCASES = [{
  _id: '1',
  title: "Modern Premium Living Room",
  type: "Cozy Volumetric Layout",
  image: "/uploads/fallback1.jpg",
  category: "Living"
}, {
  _id: '2',
  title: "Teal Compact Lounge Area",
  type: "Minimal Sofa Configuration",
  image: "/uploads/fallback2.jpg",
  category: "Living"
}, {
  _id: '3',
  title: "Modular Kitchen Solutions",
  type: "L-Shaped Premium Layout",
  image: "/uploads/fallback3.jpg",
  category: "Organisation"
}, {
  _id: '4',
  title: "Linear Dining Architecture",
  type: "Parallel Layout Deck",
  image: "/uploads/fallback4.jpg",
  category: "Organisation"
}];
const Home = () => {
  const [allShowcases] = useState(DEFAULT_SHOWCASES);
  const livingDesigns = allShowcases.filter(item => item.category === 'Living');
  const organisationDesigns = allShowcases.filter(item => item.category === 'Organisation');
  const materialityDesigns = allShowcases.filter(item => item.category === 'Materiality');
  const detailsDesigns = allShowcases.filter(item => item.category === 'Details');
  return <div className="text-obsidianplum bg-babyblossom overflow-x-hidden selection:bg-creamypeach selection:text-creamypeach">
      <HeroSlider />
      <CategorySlider />
      <PortfolioSlider />

      <div className="space-y-4 my-8">
        <ProductGridSlider sectionTitle="Living" categorySlug="living-room" showcases={livingDesigns} icon={<Sofa className="w-5 h-5 inline-block mr-2 text-gray-700" />} />
        <ProductGridSlider sectionTitle="Organisation" categorySlug="organisation" showcases={organisationDesigns} icon={<Layers className="w-5 h-5 inline-block mr-2 text-gray-700" />} />
        <ProductGridSlider sectionTitle="Materiality" categorySlug="materiality" showcases={materialityDesigns} icon={<Component className="w-5 h-5 inline-block mr-2 text-gray-700" />} />
        <ProductGridSlider sectionTitle="Details" categorySlug="details" showcases={detailsDesigns} icon={<Sliders className="w-5 h-5 inline-block mr-2 text-gray-700" />} />
      </div>

      <PaletteStaging />
      <BlueprintSequence />

      <style dangerouslySetInnerHTML={{
      __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `
    }} />
    </div>;
};
export default Home;

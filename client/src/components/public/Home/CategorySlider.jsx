import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Home as HomeIcon, Archive, Palette, Compass, ChefHat, Bed, Sofa, Bath, Utensils, Baby, Wine, Shrink, Maximize, Briefcase, DoorOpen, Frame, Paintbrush, Layers, Grid, Layout, Monitor, Star, BookOpen, Wind, TrendingUp } from 'lucide-react';
const CategorySlider = () => {
  const sliderRef = useRef(null);
  const [activeTab, setActiveTab] = useState(0);
  const designCategories = [{
    name: 'Living',
    icon: <HomeIcon size={14} />,
    items: [{
      name: "Kitchen Design",
      slug: "kitchen-design",
      icon: <ChefHat size={22} />
    }, {
      name: "Primary Suite",
      slug: "master-bedroom",
      icon: <Bed size={22} />
    }, {
      name: "Living Area",
      slug: "living-room",
      icon: <Sofa size={22} />
    }, {
      name: "Bath & Wellness",
      slug: "bathroom",
      icon: <Bath size={22} />
    }, {
      name: "Dining",
      slug: "dining-room",
      icon: <Utensils size={22} />
    }, {
      name: "Guest Suite",
      slug: "guest-bedroom",
      icon: <Bed size={22} />
    }, {
      name: "Youth Spaces",
      slug: "kids-bedroom",
      icon: <Baby size={22} />
    }]
  }, {
    name: 'Organisation',
    icon: <Archive size={14} />,
    items: [{
      name: "Wardrobe Systems",
      slug: "wardrobe",
      icon: <Archive size={22} />
    }, {
      name: "Display & Serving",
      slug: "crockery-units",
      icon: <Layers size={22} />
    }, {
      name: "Bar & Lounge",
      slug: "home-bar",
      icon: <Wine size={22} />
    }, {
      name: "Sink & Fixture",
      slug: "kitchen-sinks",
      icon: <Shrink size={22} />
    }, {
      name: "Space Optimisation",
      slug: "space-saving",
      icon: <Maximize size={22} />
    }, {
      name: "Focus Studio",
      slug: "home-office",
      icon: <Briefcase size={22} />
    }, {
      name: "Entry Portal",
      slug: "foyer",
      icon: <DoorOpen size={22} />
    }]
  }, {
    name: 'Materiality',
    icon: <Palette size={14} />,
    items: [{
      name: "Wall Architecture",
      slug: "wall-decor",
      icon: <Frame size={22} />
    }, {
      name: "Colour & Paint",
      slug: "wall-paint",
      icon: <Paintbrush size={22} />
    }, {
      name: "Surface Coverings",
      slug: "wallpaper",
      icon: <Layers size={22} />
    }, {
      name: "Flooring",
      slug: "flooring",
      icon: <Grid size={22} />
    }, {
      name: "Tile & Stone",
      slug: "tiles",
      icon: <Grid size={22} />
    }, {
      name: "Ceiling Volume",
      slug: "false-ceiling",
      icon: <Layout size={22} />
    }, {
      name: "Media Console",
      slug: "tv-unit",
      icon: <Monitor size={22} />
    }]
  }, {
    name: 'Details',
    icon: <Compass size={14} />,
    items: [{
      name: "Meditation Nook",
      slug: "pooja-room",
      icon: <Star size={22} />
    }, {
      name: "Study & Library",
      slug: "study-room",
      icon: <BookOpen size={22} />
    }, {
      name: "Light & Glass",
      slug: "window",
      icon: <Wind size={22} />
    }, {
      name: "Doors & Passage",
      slug: "door",
      icon: <DoorOpen size={22} />
    }, {
      name: "Ascent Stair",
      slug: "staircase",
      icon: <TrendingUp size={22} />
    }, {
      name: "Terrace Living",
      slug: "balcony",
      icon: <Wind size={22} />
    }, {
      name: "Signature Projects",
      slug: "livspace-homes",
      icon: <HomeIcon size={22} />
    }]
  }];
  const slideLeft = () => {
    if (sliderRef.current) sliderRef.current.scrollLeft -= sliderRef.current.clientWidth;
  };
  const slideRight = () => {
    if (sliderRef.current) sliderRef.current.scrollLeft += sliderRef.current.clientWidth;
  };
  return <section className="py-20 select-none bg-babyblossom">
      <div className="max-w-[1440px] mx-auto px-6 md:px-16">

        
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-6 mb-12">
          <div>
            <span className="text-creamypeach font-bold text-[10px] uppercase tracking-[0.3em] block mb-2">
              Architectural Taxonomy
            </span>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter leading-none">
              <span className="font-light italic text-creamypeach"> Explore By Category Blueprint</span>
            </h2>
          </div>

          
          <div className="flex flex-wrap gap-2 bg-onionwhite border border-onionwhite p-1.5 rounded-2xl">
            {designCategories.map((tab, idx) => <button key={idx} onClick={() => {
            setActiveTab(idx);
            if (sliderRef.current) sliderRef.current.scrollLeft = 0;
          }} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${activeTab === idx ? 'bg-creamypeach text-white shadow-md' : 'text-babyblossom0 hover:text-obsidianplum hover:bg-onionwhite'}`}>
                {tab.icon}
                {tab.name}
              </button>)}
          </div>

          
          <div className="flex gap-2 self-end lg:self-auto">
            <button onClick={slideLeft} className="h-12 w-12 rounded-xl bg-obsidianplum border border-obsidianplum flex items-center justify-center font-black text-white hover:bg-creamypeach hover:border-obsidianplum transition-all active:scale-95 shadow-md cursor-pointer">
              &#8592;
            </button>
            <button onClick={slideRight} className="h-12 w-12 rounded-xl bg-obsidianplum border border-obsidianplum flex items-center justify-center font-black text-white hover:bg-creamypeach hover:border-obsidianplum transition-all active:scale-95 shadow-md cursor-pointer">
              &#8594;
            </button>
          </div>
        </div>

        
        <div className="relative">
          <div ref={sliderRef} className="flex gap-6 overflow-x-auto scroll-smooth no-scrollbar py-4 px-2" style={{
          scrollSnapType: 'x mandatory'
        }}>
            {designCategories[activeTab].items.map((cat, idx) => <Link key={idx} to={`/Blueprint/${cat.slug}`} className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] shrink-0 bg-onionwhite border border-border-glass-light rounded-2xl py-12 px-6 flex flex-col items-center justify-center text-center transition-all duration-300 hover:bg-babyblossom hover:border-creamypeach-dark hover:shadow-lg hover:-translate-y-1.5 group snap-start cursor-pointer">
                <div className="h-16 w-16 rounded-2xl bg-onionwhite border border-border-glass-light flex items-center justify-center text-babyblossom0 group-hover:text-white group-hover:bg-creamypeach group-hover:border-obsidianplum shadow-inner transition-all duration-300 group-hover:rotate-3">
                  {cat.icon}
                </div>
                <h4 className="mt-6 text-[11px] font-black uppercase tracking-wider text-obsidianplum group-hover:text-creamypeach transition-colors leading-snug">
                  {cat.name}
                </h4>
                <span className="text-[9px] font-bold text-creamypeach opacity-0 group-hover:opacity-100 transition-all mt-4 tracking-widest transform translate-y-1 group-hover:translate-y-0 duration-300">
                  VIEW PORTAL &rarr;
                </span>
              </Link>)}
          </div>

          
          <div className="absolute top-0 left-0 h-full w-12 bg-gradient-to-r from-babyblossom to-transparent pointer-events-none" />
          <div className="absolute top-0 right-0 h-full w-12 bg-gradient-to-l from-babyblossom to-transparent pointer-events-none" />
        </div>

      </div>

      <style dangerouslySetInnerHTML={{
      __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `
    }} />
    </section>;
};
export default CategorySlider;

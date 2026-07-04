import React, { useState } from 'react';
import { X, ArrowUpRight, CheckCircle2 } from 'lucide-react';
const BlueprintSequence = () => {
  const [selectedPhase, setSelectedPhase] = useState(null);
  const stepsData = [{
    phase: "01",
    name: "Concept & Space Planning",
    headline: "Initial Layout Strategy & Structural Scope",
    subTasks: [{
      title: "Client Consultation & Briefing",
      desc: "Understanding client lifestyle aesthetics, spatial challenges, timeline preferences, and budgetary boundaries."
    }, {
      title: "Site Measurement & Survey",
      desc: "Conducting highly precise on-site mapping of physical structures, wall projections, heights, and door-window layouts."
    }, {
      title: "Layout & Space Planning (2D Plans)",
      desc: "Drafting optimized floor plan blueprints detailing furniture circulation matrices and unhindered traffic flow paths."
    }, {
      title: "Mood Boards & Theme Selection",
      desc: "Curation of foundational design directions spanning Modern Minimalist, Luxury Classical, or Contemporary finishes."
    }]
  }, {
    phase: "02",
    name: "Technical Drawings & Civil Specs",
    headline: "Advanced Engineering Blueprint Routing",
    subTasks: [{
      title: "Electrical & Lighting Layouts",
      desc: "Mapping core automation switches, localized charging sockets, concealed ambient profiles, and focal light setups."
    }, {
      title: "Plumbing Infrastructure Plans",
      desc: "Strategizing integrated water lines, kitchen modular sinks inlet-outlets, and luxury bathroom fixture coordinates."
    }, {
      title: "False Ceiling Architectures (RCP)",
      desc: "Engineering Reflected Ceiling Plans displaying multilevel drops, materials (Gypsum/POP), and lighting channels."
    }, {
      title: "Flooring & Joint Alignments",
      desc: "Detailing high-precision tiling grids, stone inlay cut directions, and modular wooden locking profiles."
    }]
  }, {
    phase: "03",
    name: "Custom Furniture & Millwork",
    headline: "Bespoke Structural Storage & Modular Carpentry",
    subTasks: [{
      title: "Modular Kitchen Matrix",
      desc: "Engineering functional work triangles (Hob, Sink, Fridge), tandem organizers, tall pantries, and gola profiles."
    }, {
      title: "Wardrobes & Walk-In Closets",
      desc: "Drafting internal configurations with glass shutters, localized lighting rods, and hidden integrated safes."
    }, {
      title: "Media Consoles & Claddings",
      desc: "Designing living room entertainment layouts with luxury charcoal louvers, veneers, and Italian marble backdrops."
    }, {
      title: "Loose & Accent Furniture Design",
      desc: "Custom profiling of luxury master beds, high-end dining table bases, vanity consoles, and study stations."
    }]
  }, {
    phase: "04",
    name: "Material Curation & Procurement",
    headline: "Premium Finishes & Architectural Component Sourcing",
    subTasks: [{
      title: "Surfaces & Veneer Textures",
      desc: "Handpicking high-pressure laminates, premium open-grain veneers, acrylics, and specialized PU paints."
    }, {
      title: "Hardware Systems & Channels",
      desc: "Integrating top-tier European soft-close hinges, heavy-duty under-mount runner tracks, and profiling grips."
    }, {
      title: "Textiles & Upholstery Coordination",
      desc: "Selecting high-rub-count couch fabrics, bespoke linen draperies, genuine leather hides, and visual carpets."
    }, {
      title: "Countertops & Sanitaryware Selection",
      desc: "Sourcing zero-porosity Quartz surfaces, exotic granite blocks, and premium matte-finish bathroom fittings."
    }]
  }, {
    phase: "05",
    name: "Site Execution & Styling",
    headline: "On-Site Turnkey Handover & Aesthetic Layering",
    subTasks: [{
      title: "Project Management Supervision",
      desc: "Cross-coordinating diverse master artisans, carpenters, and civil teams to guarantee strict milestone check loops."
    }, {
      title: "Precision Quality Audits",
      desc: "Executing rigorous evaluations for bubble-free edge bandings, perfect laser alignments, and surface grain continuity."
    }, {
      title: "High-End Wall Treatments",
      desc: "Deploying structural wall moldings, concrete texture plasters, metal strip inserts, and premium canvas wallpapers."
    }, {
      title: "Aesthetic Styling & Decor Handover",
      desc: "Final contextual placement of premium artifacts, gallery art wraps, task table illuminations, and custom organic setups."
    }]
  }];
  return <section className="bg-babyblossom py-32 px-6 md:px-16 max-w-[1440px] mx-auto select-none relative overflow-hidden antialiased">

      
      <div className="absolute top-0 right-0 w-96 h-96 bg-creamypeach/5 rounded-full blur-[120px] pointer-events-none" />

      
      <div className="max-w-4xl border-b border-onionwhite pb-10 mb-20">
        <span className="text-creamypeach font-bold text-[10px] uppercase tracking-[0.3em]">
          Execution Framework
        </span>
        <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase mt-3 leading-tight text-obsidianplum">
          The Project Design Lifecycle
        </h2>
      </div>

      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 relative z-10">
        {stepsData.map((seq, idx) => <div key={idx} onClick={() => setSelectedPhase(seq)} className="p-6 rounded-2xl bg-babyblossom border border-onionwhite hover:border-creamypeach-dark/40 hover:bg-babyblossom hover:shadow-[0_15px_30px_-10px_rgba(120,113,108,0.15)] transition-all duration-300 group flex flex-col justify-between cursor-pointer h-64 min-h-[250px]">
            <div>
              
              <div className="text-4xl font-extralight text-creamypeach/20 mb-8 group-hover:text-creamypeach/40 transition-colors duration-300">
                {seq.phase}
              </div>
              
              <h4 className="text-xs font-bold text-obsidianplum uppercase tracking-wide leading-snug group-hover:text-creamypeach transition-colors duration-300">
                {seq.name}
              </h4>
            </div>

            
            <div className="flex items-center justify-between pt-4 border-t border-onionwhite/80">
              <span className="text-[9px] uppercase tracking-widest font-bold text-greycarmine group-hover:text-greycarmine transition-colors">
                Explore Sub-tasks
              </span>
              <ArrowUpRight size={12} className="text-greycarmine group-hover:text-creamypeach group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
          </div>)}
      </div>

      
      {selectedPhase && <div className="fixed inset-0 bg-obsidianplum/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all" onClick={() => setSelectedPhase(null)}>
          <div className="bg-onionwhite border border-onionwhite rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col relative max-h-[85vh] animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            
            <button onClick={() => setSelectedPhase(null)} className="absolute top-6 right-6 text-greycarmine hover:text-obsidianplum bg-onionwhite border border-onionwhite p-2.5 rounded-xl transition-all">
              <X size={14} />
            </button>

            
            <div className="p-8 border-b border-onionwhite bg-babyblossom">
              <span className="text-[9px] font-bold text-creamypeach tracking-[0.2em] uppercase block">
                PHASE {selectedPhase.phase} — WORKFLOW SPECS
              </span>
              <h2 className="text-lg font-bold text-obsidianplum mt-1.5 uppercase tracking-wide">
                {selectedPhase.name}
              </h2>
              <p className="text-xs text-babyblossom0 font-bold mt-1 uppercase tracking-wider">
                {selectedPhase.headline}
              </p>
            </div>

            
            <div className="p-8 overflow-y-auto space-y-4 no-scrollbar bg-onionwhite">
              {selectedPhase.subTasks.map((task, sIdx) => <div key={sIdx} className="flex gap-4 p-4 rounded-xl bg-babyblossom border border-onionwhite/80 transition-all hover:border-onionwhite">
                  <div className="flex-shrink-0 pt-0.5">
                    <CheckCircle2 size={14} className="text-creamypeach" />
                  </div>
                  <div className="space-y-1">
                    <h5 className="text-xs font-bold text-obsidianplum uppercase tracking-wide">
                      {task.title}
                    </h5>
                    <p className="text-[11px] text-babyblossom0 font-medium leading-relaxed">
                      {task.desc}
                    </p>
                  </div>
                </div>)}
            </div>

            
            <div className="p-6 bg-babyblossom border-t border-onionwhite flex justify-end">
              <button onClick={() => setSelectedPhase(null)} className="px-5 py-2.5 bg-obsidianplum text-white hover:bg-creamypeach border border-obsidianplum rounded-xl text-[10px] font-bold tracking-widest uppercase transition-all shadow-sm">
                Close View
              </button>
            </div>
          </div>
        </div>}

      <style dangerouslySetInnerHTML={{
      __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `
    }} />
    </section>;
};
export default BlueprintSequence;

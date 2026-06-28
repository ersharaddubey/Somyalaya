import React from 'react';
const Footer = () => {
  return <footer className="bg-obsidianplum text-greycarmine py-20 md:py-24 px-6 border-t-2 border-creamypeach/20">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-16 mb-16">
        
        
        <div className="col-span-1 md:col-span-1">
          <h4 className="text-white text-3xl font-black tracking-tighter mb-6">
            Somyalaya<span className="text-creamypeach">.</span>
          </h4>
          <p className="text-sm font-medium leading-relaxed opacity-70 max-w-md">
            Transforming ordinary spaces into extraordinary experiences. Elevating aesthetics, functionality, and comfort for your dream home and workspace.
          </p>
        </div>
        
        
        <div>
          <h4 className="text-white font-black uppercase tracking-[0.2em] text-[10px] mb-6">Visit Studio</h4>
          <div className="space-y-2 font-medium text-sm opacity-80">
            <p>Behind Infiniti Mall, Andheri East</p>
            <p>Maharashtra, India</p>
          </div>
        </div>

        
        <div>
          <h4 className="text-white font-black uppercase tracking-[0.2em] text-[10px] mb-6">Working Hours</h4>
          <div className="space-y-2 font-medium text-sm opacity-80">
            <p>Mon - Sat: 10:00 AM - 7:00 PM</p>
            <p>Sunday: Closed</p>
          </div>
        </div>
      </div>

      
      <div className="max-w-7xl mx-auto pt-8 border-t border-white/10 text-center text-[10px] opacity-60 font-medium">
        © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
      </div>
    </footer>;
};
export default Footer;

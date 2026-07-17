import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-obsidianplum text-greycarmine pt-24 pb-12 px-6 md:px-12 border-t border-creamypeach/10 font-sans relative overflow-hidden">
      
      {/* Background Architectural Subtle Pattern Grid Line */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Main Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-white/5">
          
          {/* Brand & Statement (Takes 4 Columns) */}
          <div className="md:col-span-4 flex flex-col justify-between h-full space-y-8">
            <div>
              <h4 className="text-white text-3xl font-black tracking-tighter mb-4">
                Somyalaya<span className="text-creamypeach">.</span>
              </h4>
              <p className="text-xs font-normal tracking-wide leading-relaxed opacity-50 max-w-xs uppercase">
                Transforming ordinary spaces into extraordinary experiences. Elevating aesthetics, functionality, and comfort for your dream home.
              </p>
            </div>

            {/* Response Protocol Badge */}
            <div className="w-fit">
              <span className="inline-flex items-center gap-2.5 bg-white/[0.02] border border-white/5 px-3 py-1.5 text-[9px] font-mono tracking-[0.2em] uppercase text-amber-200/70">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Response Protocol // Within 2 Hours
              </span>
            </div>
             <a href="mailto:info@Somyalaya.com" className="text-xs opacity-80 hover:text-creamypeach transition-colors break-words font-mono">
                © {new Date().getFullYear()} Somyalaya. Corp Reference.
              </a>
          </div>

          {/* Compact Navigation Hub (Takes 5 Columns) */}
          <div className="md:col-span-5 grid grid-cols-2 gap-8">
            
            {/* Column: Internal Architecture */}
            <div>
              <p className="text-[10px] font-mono tracking-[0.3em] text-white/40 uppercase mb-5">// Directory</p>
              <div className="flex flex-col space-y-3 text-xs font-medium opacity-70">
                <Link to="/BecomePartner" className="hover:text-creamypeach transition-colors w-fit">Become A Partner</Link>
                <Link to="/WorkAsFreelancer" className="hover:text-creamypeach transition-colors w-fit">Work As Freelancer</Link>
                <Link to="/CollaborateWithUs" className="hover:text-creamypeach transition-colors w-fit">Collaborate With Us</Link>
                <Link to="/designer-payout" className="hover:text-creamypeach transition-colors w-fit mt-2 pt-2 border-t border-white/5 text-white/40">Designer Dashboard</Link>
              </div>
            </div>

            {/* Column: Compliance & Trust */}
            <div>
              <p className="text-[10px] font-mono tracking-[0.3em] text-white/40 uppercase mb-5">// Compliance</p>
              <div className="flex flex-col space-y-3 text-xs font-medium opacity-70">
                <Link to="/privacy-policy" className="hover:text-creamypeach transition-colors w-fit">Privacy Policy</Link>
                <Link to="/terms" className="hover:text-creamypeach transition-colors w-fit">Terms & Conditions</Link>
                <Link to="/refund-policy" className="hover:text-creamypeach transition-colors w-fit">Refund Policy</Link>
                <Link to="/payout-policy" className="hover:text-creamypeach transition-colors w-fit">Payout Rules</Link>
              </div>
            </div>

          </div>

          {/* Studio Contact Deck (Takes 3 Columns) */}
          <div className="md:col-span-3 flex flex-col space-y-6 border-l-0 md:border-l border-white/5 md:pl-8">
            <div>
              <p className="text-[9px] font-mono tracking-[0.3em] text-white/30 uppercase mb-1">Studio Headquarters</p>
              <p className="text-xs opacity-70 leading-relaxed font-light">
                Kamani-Kurla West, <br />Mumbai, Maharashtra
              </p>
            </div>

            <div>
              <p className="text-[9px] font-mono tracking-[0.3em] text-white/30 uppercase mb-1">Direct Line</p>
              <a href="tel:+918922096699" className="text-xs font-semibold opacity-90 text-white hover:text-creamypeach transition-colors">
                +91 8922096699
              </a>
            </div>

            <div>
              <p className="text-[9px] font-mono tracking-[0.3em] text-white/30 uppercase mb-1">Design Board</p>
              <a href="mailto:info@Somyalaya.com" className="text-xs opacity-80 hover:text-creamypeach transition-colors break-words font-mono">
                info@Somyalaya.com
              </a>
            </div>
          </div>

        </div>

        {/* Lower Footer (Copyright & Structured Social Matrix) */}
       <div className="pt-8 w-full border-t border-white/5 flex flex-col gap-6 text-[10px] tracking-wider uppercase font-mono opacity-40">
  
  {/* Row 1: Portfolio Decks (Full Width) */}
  <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.03] pb-4">
    <span className="text-white/30 text-[9px] min-w-max">// Portfolio Decks:</span>
    <div className="flex flex-wrap items-center justify-between md:justify-end flex-1 gap-x-8 gap-y-2">
      <a href="https://in.pinterest.com/somyalaya/" target="_blank" rel="noreferrer" className="hover:text-creamypeach transition-colors flex items-center gap-0.5 group">
        Pinterest <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://www.instagram.com/somyalaya" target="_blank" rel="noreferrer" className="hover:text-creamypeach transition-colors flex items-center gap-0.5 group">
        Instagram <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://www.houzz.in/pro/webuser-961441707/somyalaya" target="_blank" rel="noreferrer" className="hover:text-creamypeach transition-colors flex items-center gap-0.5 group">
        Houzz <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-creamypeach transition-colors flex items-center gap-0.5 group">
        LinkedIn <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://www.facebook.com/profile.php?id=61592061051042" target="_blank" rel="noreferrer" className="hover:text-creamypeach transition-colors flex items-center gap-0.5 group">
        Facebook <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
    </div>
  </div>

  {/* Row 2: Conversations (Full Width) */}
  <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4">
    <span className="text-white/30 text-[9px] min-w-max">// Conversations:</span>
    <div className="flex flex-wrap items-center justify-between md:justify-end flex-1 gap-x-8 gap-y-2">
      <a href="https://whatsapp.com/channel/YOUR_CHANNEL_ID" target="_blank" rel="noreferrer" className="hover:text-creamypeach transition-colors flex items-center gap-0.5 group">
        WhatsApp <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://t.me/somyalayaINT" target="_blank" rel="noreferrer" className="hover:text-creamypeach transition-colors flex items-center gap-0.5 group">
        Telegram <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://x.com/Somyalaya" target="_blank" rel="noreferrer" className="hover:text-creamypeach transition-colors flex items-center gap-0.5 group">
        X <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://www.reddit.com/user/Somyalaya/" target="_blank" rel="noreferrer" className="hover:text-creamypeach transition-colors flex items-center gap-0.5 group">
        Reddit <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://www.threads.com/@somyalaya" target="_blank" rel="noreferrer" className="hover:text-creamypeach transition-colors flex items-center gap-0.5 group">
        Threads <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
    </div>
  </div>

</div>

      </div>
    </footer>
  );
};

export default Footer;
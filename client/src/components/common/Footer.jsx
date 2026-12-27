import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="pt-24 pb-12 px-6 md:px-12 border-t border-line bg-canvas text-ink font-sans relative overflow-hidden">
      
      {/* Subtle architectural grid texture */}
      <div aria-hidden="true" className="absolute inset-0 sy-architectural-grid pointer-events-none" />
      

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Main Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-line">
          
          {/* Brand & Statement (Takes 4 Columns) */}
          <div className="md:col-span-4 flex flex-col justify-between h-full space-y-8">
            <div>
              <h4 className="text-3xl font-black tracking-tighter mb-4">
                Somyalaya<span className="text-brand">.</span>
              </h4>
              <p className="text-xs font-normal tracking-wide leading-relaxed text-muted max-w-xs uppercase">
                Transforming ordinary spaces into extraordinary experiences. Elevating aesthetics, functionality, and comfort for your dream home.
              </p>
            </div>

            {/* Response Protocol Badge */}
            <div className="w-fit">
              <span className="inline-flex items-center gap-2.5 bg-surface-soft text-ink border border-line px-3 py-1.5 text-[9px] font-mono tracking-[0.2em] uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" aria-hidden="true" />
                Response Protocol // Within 2 Hours
              </span>
            </div>
             <a href="mailto:info@Somyalaya.com" className="text-xs text-muted hover:text-brand transition-colors break-words font-mono">
                © {new Date().getFullYear()} Somyalaya. Corp Reference.
              </a>
          </div>

          {/* Compact Navigation Hub (Takes 5 Columns) */}
          <div className="md:col-span-5 grid grid-cols-2 gap-8">
            
            {/* Column: Internal Architecture */}
            <div>
              <p className="text-[10px] font-mono tracking-[0.3em] uppercase mb-5 text-muted">// Directory</p>
              <div className="flex flex-col space-y-3 text-xs font-medium text-muted">
                <Link to="/BecomePartner" className="hover:text-brand transition-colors w-fit">Become A Partner</Link>
                <Link to="/WorkAsFreelancer" className="hover:text-brand transition-colors w-fit">Work As Freelancer</Link>
                <Link to="/CollaborateWithUs" className="hover:text-brand transition-colors w-fit">Collaborate With Us</Link>
                <Link to="/interior-designers" className="hover:text-brand transition-colors w-fit">Designers by City</Link>
                <Link to="/ideas" className="hover:text-brand transition-colors w-fit">Interior Ideas</Link>
                <Link to="/regional" className="hover:text-brand transition-colors w-fit">Regional Gallery</Link>
                <Link to="/designer-payout" className="hover:text-brand transition-colors w-fit mt-2 pt-2 border-t border-line">Designer Dashboard</Link>
              </div>
            </div>

            {/* Column: Compliance & Trust */}
            <div>
              <p className="text-[10px] font-mono tracking-[0.3em] uppercase mb-5 text-muted">// Compliance</p>
              <div className="flex flex-col space-y-3 text-xs font-medium text-muted">
                <Link to="/privacy-policy" className="hover:text-brand transition-colors w-fit">Privacy Policy</Link>
                <Link to="/terms" className="hover:text-brand transition-colors w-fit">Terms & Conditions</Link>
                <Link to="/refund-policy" className="hover:text-brand transition-colors w-fit">Refund Policy</Link>
                <Link to="/payout-policy" className="hover:text-brand transition-colors w-fit">Payout Rules</Link>
              </div>
            </div>

          </div>

          {/* Studio Contact Deck (Takes 3 Columns) */}
          <div className="md:col-span-3 flex flex-col space-y-6 border-l-0 md:border-l md:border-line md:pl-8">
            <div>
              <p className="text-[9px] font-mono tracking-[0.3em] uppercase mb-1 text-muted">Studio Headquarters</p>
              <p className="text-xs text-muted leading-relaxed font-light">
                Kamani-Kurla West, <br />Mumbai, Maharashtra
              </p>
            </div>

            <div>
              <p className="text-[9px] font-mono tracking-[0.3em] uppercase mb-1 text-muted">Direct Line</p>
              <a href="tel:+918922096699" className="text-xs text-ink font-semibold hover:text-brand transition-colors">
                +91 8922096699
              </a>
            </div>

            <div>
              <p className="text-[9px] font-mono tracking-[0.3em] uppercase mb-1 text-muted">Design Board</p>
              <a href="mailto:info@Somyalaya.com" className="text-xs text-muted hover:text-brand transition-colors break-words font-mono">
                info@Somyalaya.com
              </a>
            </div>
          </div>

        </div>

        {/* Lower Footer (Copyright & Structured Social Matrix) */}
       <div className="pt-8 w-full border-t border-line flex flex-col gap-6 text-[10px] tracking-wider uppercase font-mono text-muted">
  
  {/* Row 1: Portfolio Decks (Full Width) */}
  <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-line pb-4">
    <span className="text-[9px] min-w-max">// Portfolio Decks:</span>
    <div className="flex flex-wrap items-center justify-between md:justify-end flex-1 gap-x-8 gap-y-2">
      <a href="https://in.pinterest.com/somyalaya/" target="_blank" rel="noreferrer" className="hover:text-brand transition-colors flex items-center gap-0.5 group">
        Pinterest <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://www.instagram.com/somyalaya" target="_blank" rel="noreferrer" className="hover:text-brand transition-colors flex items-center gap-0.5 group">
        Instagram <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://www.houzz.in/pro/webuser-961441707/somyalaya" target="_blank" rel="noreferrer" className="hover:text-brand transition-colors flex items-center gap-0.5 group">
        Houzz <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-brand transition-colors flex items-center gap-0.5 group">
        LinkedIn <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://www.facebook.com/profile.php?id=61592061051042" target="_blank" rel="noreferrer" className="hover:text-brand transition-colors flex items-center gap-0.5 group">
        Facebook <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
    </div>
  </div>

  {/* Row 2: Conversations (Full Width) */}
  <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4">
    <span className="text-[9px] min-w-max">// Conversations:</span>
    <div className="flex flex-wrap items-center justify-between md:justify-end flex-1 gap-x-8 gap-y-2">
      <a href="https://whatsapp.com/channel/YOUR_CHANNEL_ID" target="_blank" rel="noreferrer" className="hover:text-brand transition-colors flex items-center gap-0.5 group">
        WhatsApp <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://t.me/somyalayaINT" target="_blank" rel="noreferrer" className="hover:text-brand transition-colors flex items-center gap-0.5 group">
        Telegram <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://x.com/Somyalaya" target="_blank" rel="noreferrer" className="hover:text-brand transition-colors flex items-center gap-0.5 group">
        X <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://www.reddit.com/user/Somyalaya/" target="_blank" rel="noreferrer" className="hover:text-brand transition-colors flex items-center gap-0.5 group">
        Reddit <span className="transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300 text-[8px] ml-0.5">↗</span>
      </a>
      <a href="https://www.threads.com/@somyalaya" target="_blank" rel="noreferrer" className="hover:text-brand transition-colors flex items-center gap-0.5 group">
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

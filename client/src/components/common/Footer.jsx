import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-obsidianplum text-greycarmine pt-20 pb-10 px-6 border-t border-creamypeach/10">
      {/* Main Grid Section */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 mb-16">
        
        {/* Column 1: Brand Info */}
        <div className="sm:col-span-2 md:col-span-1">
          <h4 className="text-white text-3xl font-black tracking-tighter mb-5">
            Somyalaya<span className="text-creamypeach">.</span>
          </h4>
          <p className="text-sm font-medium leading-relaxed opacity-60 max-w-sm">
            Transforming ordinary spaces into extraordinary experiences. Elevating aesthetics, functionality, and comfort for your dream home.
          </p>
        </div>
        
        {/* Column 2: Legal & Payouts (Upar shift kiya hua menu) */}
        <div>
          <h4 className="text-white font-bold uppercase tracking-[0.15em] text-xs mb-5">Legal & Policies</h4>
          <div className="flex flex-col space-y-3 text-sm font-medium opacity-70">
            <Link to="/privacy-policy" className="hover:text-creamypeach transition-colors w-fit">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-creamypeach transition-colors w-fit">Terms & Conditions</Link>
            <Link to="/refund-policy" className="hover:text-creamypeach transition-colors w-fit">Refund Policy</Link>
          </div>
        </div>

        {/* Column 3: Designer Corner */}
        <div>
          <h4 className="text-white font-bold uppercase tracking-[0.15em] text-xs mb-5">Designers</h4>
          <div className="flex flex-col space-y-3 text-sm font-medium opacity-70">
            <Link to="/designer-payout" className="hover:text-creamypeach transition-colors w-fit">Designer Payout</Link>
            <Link to="/payout-policy" className="hover:text-creamypeach transition-colors w-fit">Payout Policy</Link>
            <Link to="/commission" className="hover:text-creamypeach transition-colors w-fit">Commission Disclosure</Link>
          </div>
        </div>
        {/* Column 4: Designer Corner */}
        <div>
          <h4 className="text-white font-bold uppercase tracking-[0.15em] text-xs mb-5">Join With Us</h4>
          <div className="flex flex-col space-y-3 text-sm font-medium opacity-70">
            <Link to="/BecomePartner" className="hover:text-creamypeach transition-colors w-fit">Become A Partner</Link>
            <Link to="/WorkAsFreelancer" className="hover:text-creamypeach transition-colors w-fit">Work As Freelancer</Link>
            <Link to="/CollaborateWithUs" className="hover:text-creamypeach transition-colors w-fit">Collaborate With Us</Link>
          </div>
        </div>

      </div>

      {/* Bottom Copyright Section */}
      <div className="max-w-7xl mx-auto border-t border-white/5 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs opacity-50 font-medium">
        <div>
          © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
        </div>
        <div className="flex gap-4">
          {/* Aap chahein toh yahan small social links daal sakte hain */}
          <span className="hover:text-creamypeach cursor-pointer transition-colors">Instagram</span>
          <span className="hover:text-creamypeach cursor-pointer transition-colors">Pinterest</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
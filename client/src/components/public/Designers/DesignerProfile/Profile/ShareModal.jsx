import { Send, X, Mail } from 'lucide-react';
const WhatsAppIcon = () => <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.703 1.456h.004c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>;
const XTwitterIcon = () => <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>;
const FacebookIcon = () => <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
  </svg>;
const LinkedinIcon = () => <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>;
const TelegramIcon = () => <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161c-.18 1.897-.962 6.502-1.359 8.627-.168.9-.501 1.201-.82 1.23-1.028.093-1.808-.68-2.801-1.33-1.554-1.018-2.431-1.653-3.942-2.648-1.745-1.15-1.123-1.783.381-3.344.393-.41 7.228-6.632 7.362-7.199.017-.071.033-.336-.125-.477-.159-.141-.393-.093-.563-.054-.242.054-4.106 2.611-11.584 7.653-.8 1.1-.564 1.62.158 1.84 1.054.324 1.896.536 2.528.74.887.285 1.637.33 2.115.257.625-.096 1.921-.786 2.189-1.542.268-.756.268-1.404.188-1.542-.08-.138-.295-.221-.619-.383z" />
  </svg>;
const RedditIcon = () => <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M24 11.5c0-1.65-1.35-3-3-3-.96 0-1.86.48-2.42 1.24-1.64-1-3.85-1.64-6.29-1.72l1.35-4.24 3.71.79c.04.97.84 1.73 1.82 1.73 1.01 0 1.83-.82 1.83-1.83 0-1.01-.82-1.83-1.83-1.83-.87 0-1.6.61-1.78 1.41l-4.11-.88c-.18-.04-.37.06-.43.24l-1.53 4.81c-2.52.05-4.8.71-6.47 1.73-.56-.74-1.46-1.22-2.42-1.22-1.65 0-3 1.35-3 3 0 1.11.61 2.09 1.51 2.61-.11.45-.16.92-.16 1.39 0 4.14 4.93 7.5 11 7.5s11-3.36 11-7.5c0-.47-.05-.94-.17-1.39.91-.53 1.52-1.51 1.52-2.61zm-18 1c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5c0 .83-.67 1.5-1.5 1.5s-1.5-.67-1.5-1.5zm11 4.5c-1.76 1.76-5.11 1.76-6.87 0-.1-.1-.1-.26 0-.36.1-.1.26-.1.36 0 1.56 1.56 4.59 1.56 6.15 0 .1-.1.26-.1.36 0 .1.1.1.26 0 .36zm-.75-3c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
  </svg>;
export default function ShareModal({
  isOpen,
  url,
  title,
  onClose,
  onCopyLink
}) {
  if (!isOpen) return null;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const channels = [{
    name: 'WhatsApp',
    href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
    color: 'bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366] hover:text-white',
    icon: <WhatsAppIcon />
  }, {
    name: 'X / Twitter',
    href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    color: 'bg-white/10 text-white hover:bg-white hover:text-black',
    icon: <XTwitterIcon />
  }, {
    name: 'Facebook',
    href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    color: 'bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2] hover:text-white',
    icon: <FacebookIcon />
  }, {
    name: 'LinkedIn',
    href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    color: 'bg-[#0077B5]/10 text-[#0077B5] hover:bg-[#0077B5] hover:text-white',
    icon: <LinkedinIcon />
  }, {
    name: 'Telegram',
    href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
    color: 'bg-[#24A1DE]/10 text-[#24A1DE] hover:bg-[#24A1DE] hover:text-white',
    icon: <TelegramIcon />
  }, {
    name: 'Reddit',
    href: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
    color: 'bg-[#FF4500]/10 text-[#FF4500] hover:bg-[#FF4500] hover:text-white',
    icon: <RedditIcon />
  }, {
    name: 'Email',
    href: `mailto:?subject=${encodedTitle}&body=Check%20this%20out:%20${encodedUrl}`,
    color: 'bg-white/5 text-gray-300 hover:bg-white/20 hover:text-white',
    icon: <Mail size={18} />
  }];
  return <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md" onClick={onClose}>
      
      <div className="bg-glass-staging border border-glass-light shadow-glass-depth backdrop-blur-xl rounded-2xl w-full max-w-md overflow-hidden" onClick={e => e.stopPropagation()}>
        
        <div className="flex items-center justify-between px-6 py-4 border-b border-glass-subtle">
          <h3 className="text-base font-semibold text-white tracking-wide font-sans">
            Share this link
          </h3>
          <button onClick={onClose} className="text-white/60 hover:text-white transition p-1.5 rounded-lg hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          <div>
            <label className="block text-xs font-medium text-white/70 mb-2 font-sans">
              Page Link
            </label>
            <div className="flex items-center gap-2 bg-black/20 border border-glass-subtle rounded-xl p-2 pl-3">
              <input type="text" readOnly value={url} className="bg-transparent text-xs text-white/90 w-full focus:outline-none overflow-ellipsis whitespace-nowrap select-all font-sans" />
              <button onClick={onCopyLink} className="flex items-center gap-1.5 bg-white text-[#152530] font-semibold text-xs px-4 py-2 rounded-lg transition shrink-0 hover:bg-white/90 active:scale-95 shadow-sm font-sans">
                <Send size={12} /> Copy
              </button>
            </div>
          </div>

          
          <div className="relative flex items-center">
            <div className="flex-grow border-t border-glass-subtle" />
            <span className="flex-shrink mx-3 text-xs font-medium text-white/50 font-sans">
              Or share via social media
            </span>
            <div className="flex-grow border-t border-glass-subtle" />
          </div>

          
          <div className="grid grid-cols-4 gap-x-2 gap-y-4">
            {channels.map(channel => <a key={channel.name} href={channel.href} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-2 group text-center">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 group-hover:scale-105 ${channel.color}`}>
                  {channel.icon}
                </div>
                <span className="text-[11px] font-medium text-white/70 group-hover:text-white transition truncate w-full px-1 font-sans">
                  {channel.name}
                </span>
              </a>)}
          </div>
        </div>
      </div>
    </div>;
}

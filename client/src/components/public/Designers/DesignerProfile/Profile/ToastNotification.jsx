export default function ToastNotification({
  message
}) {
  if (!message) return null;
  return <div className="fixed bottom-6 right-6 z-[70] bg-obsidianplum text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 animate-bounce">
      <span>✨</span> {message}
    </div>;
}

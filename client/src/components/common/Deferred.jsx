import { Suspense, useEffect, useRef, useState } from 'react';

// Renders its children only once they are within 400px of the screen.
export default function Deferred({ children }) {
  const ref = useRef(null);
  const [show, setShow] = useState(() => !('IntersectionObserver' in window));
  useEffect(() => {
    if (show) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShow(true), { rootMargin: '400px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [show]);
  const space = <div className="min-h-[60vh]" />;
  return show ? <Suspense fallback={space}>{children}</Suspense> : <div ref={ref}>{space}</div>;
}

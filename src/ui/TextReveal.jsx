import { useEffect, useRef, useState } from 'react';

// Word by word reveal, adapted from affectUI's Text Reveal (MIT, github.com/flohoeller/affectui).
export default function TextReveal({ text, as: Tag = 'p', className = '', stagger = 45 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`reveal ${className}`} data-shown={shown || undefined}>
      <span className="sr">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((w, i) => <span key={i}><span className="w" style={{ transitionDelay: `${i * stagger}ms` }}>{w}</span> </span>)}
      </span>
    </Tag>
  );
}

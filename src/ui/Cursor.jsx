import { useEffect, useRef } from 'react';
import { gsap } from '../lib.js';

// A dot that follows the mouse and opens into a label over anything with data-cursor="...".
export default function Cursor() {
  const dot = useRef(null), label = useRef(null);
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = dot.current; el.style.display = 'grid';
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
    const move = (e) => {
      x(e.clientX); y(e.clientY);
      const t = e.target.closest?.('[data-cursor]');
      const text = t?.dataset.cursor || '';
      if (text) label.current.textContent = text;
      el.classList.toggle('open', !!text);
      el.classList.toggle('hot', !text && !!e.target.closest?.('a,button,input,textarea,label'));
    };
    addEventListener('pointermove', move);
    return () => removeEventListener('pointermove', move);
  }, []);
  return <div className="cursor" ref={dot} aria-hidden="true"><span ref={label} /></div>;
}

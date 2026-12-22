import { useEffect, useRef } from 'react';
import { useTrack, paint, calm } from '../lib.js';
import { scroll } from '../three/stage.js';
import TextReveal from '../ui/TextReveal.jsx';

const rows = [['Hyatt', 'The Leela', 'Marriott', 'Lemon Tree Hotels'], ['Sarovar Portico', 'Ramada', 'Fortune Hotels']];

// Two lines that run in opposite directions and speed up when you scroll faster.
export default function Clients() {
  const lines = useRef([]);
  const ref = useTrack(null, () => { scroll.scene = 'none'; paint('#02211d', '#eef3f1'); });
  useEffect(() => {
    if (calm) return;
    let raf, y = scrollY, v = 0, x = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      v += ((scrollY - y) - v) * 0.1; y = scrollY; x += 1.1 + Math.abs(v) * 0.35;
      lines.current.forEach((el, i) => {
        const w = el.scrollWidth / 4, o = x % w;
        el.style.transform = `translateX(${i ? -w + o : -o}px) skewX(${Math.max(-10, Math.min(10, v * -0.18))}deg)`;
      });
    };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { y = scrollY; raf = requestAnimationFrame(tick); } });
    io.observe(ref.current);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return (
    <section className="clients" id="clients" ref={ref}>
      <TextReveal as="h2" text="Hotels that set their tables with us" />
      <ul className="sr">{rows.flat().map((c) => <li key={c}>{c}</li>)}</ul>
      <div aria-hidden="true">{rows.map((r, i) => (
        <div className="c-line" key={i} ref={(el) => { lines.current[i] = el; }}>{[0, 1, 2, 3].map((k) => <span key={k}>{r.map((c) => <i key={c}>{c}</i>)}</span>)}</div>
      ))}</div>
      <div className="why">
        <div><h3>Direct from Moradabad</h3><p>We buy straight from the workshops, so we control quality and price.</p></div>
        <div><h3>Made to your spec</h3><p>Ask for the sizes, finishes and quantities your property needs.</p></div>
        <div><h3>You talk to the family</h3><p>F&amp;B managers and purchase teams deal with us, not a sales agent.</p></div>
      </div>
    </section>
  );
}

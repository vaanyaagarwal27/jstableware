import { useEffect, useRef } from 'react';
import { useShop } from '../lib.js';

export default function Nav() {
  const { tray, go } = useShop();
  const bar = useRef(null);
  // Slides away while you scroll down, comes back as soon as you scroll up.
  useEffect(() => {
    let last = scrollY;
    const on = () => { const d = scrollY - last; if (Math.abs(d) > 6) { bar.current.classList.toggle('away', d > 0 && scrollY > innerHeight * 0.4); last = scrollY; } bar.current.classList.toggle('back', scrollY > innerHeight * 0.4); };
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  const link = (id, text) => <a href={`#${id}`} onClick={(e) => { e.preventDefault(); go(id); }}>{text}</a>;
  return (
    <header className="nav" ref={bar}>
      <a className="logo" href="#top" onClick={(e) => { e.preventDefault(); go('top'); }}>J.S. Tablewares</a>
      <nav aria-label="Main">
        <span className="nav-links">{link('finishes', 'Finishes')}{link('flatware', 'Cutlery')}{link('holloware', 'Holloware')}{link('barware', 'Barware')}{link('table', 'Table')}{link('story', 'Our story')}</span>
        <a className="nav-quote" href="#quote" onClick={(e) => { e.preventDefault(); go('quote'); }}>Request a quote{tray.length > 0 && <b key={tray.length}>{tray.length}</b>}</a>
      </nav>
    </header>
  );
}

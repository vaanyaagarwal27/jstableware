import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger, Shop, calm } from './lib.js';
import { Stage, scroll } from './three/stage.js';
import Cursor from './ui/Cursor.jsx';
import Nav from './ui/Nav.jsx';
import Skip from './ui/Skip.jsx';
import Detail from './ui/Detail.jsx';
import Hero from './sections/Hero.jsx';
import Finishes from './sections/Finishes.jsx';
import Wheel from './sections/Wheel.jsx';
import Tunnel from './sections/Tunnel.jsx';
import BarDrop from './sections/BarDrop.jsx';
import Susan from './sections/Susan.jsx';
import Words from './sections/Words.jsx';
import Story from './sections/Story.jsx';
import Clients from './sections/Clients.jsx';
import Quote from './sections/Quote.jsx';
import Footer from './sections/Footer.jsx';

export default function App() {
  const canvas = useRef(null), lenis = useRef(null), wipe = useRef(null), busy = useRef(false), opener = useRef(null);
  const [tray, setTray] = useState(() => { try { return JSON.parse(localStorage.getItem('tray')) || []; } catch { return []; } });
  const [view, setView] = useState(null);

  useEffect(() => { try { localStorage.setItem('tray', JSON.stringify(tray)); } catch { /* private mode */ } }, [tray]);

  // One clock for everything: GSAP's ticker drives smooth scrolling and the 3D stage.
  useEffect(() => {
    let stage;
    try { stage = new Stage(canvas.current, { calm }); stage.load(); } catch { document.documentElement.classList.add('no-3d'); }
    const l = calm ? null : new Lenis({ lerp: 0.1 });
    lenis.current = l;
    l?.on('scroll', ScrollTrigger.update);
    const tick = (time, delta) => { l?.raf(time * 1000); stage?.frame(Math.min(delta, 60) / 1000); };
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    const point = (e) => { scroll.pointer.x = (e.clientX / innerWidth) * 2 - 1; scroll.pointer.y = 1 - (e.clientY / innerHeight) * 2; };
    const size = () => stage?.resize();
    addEventListener('pointermove', point); addEventListener('resize', size);
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    if (import.meta.env.DEV) window.__stage = stage;
    return () => { gsap.ticker.remove(tick); l?.destroy(); removeEventListener('pointermove', point); removeEventListener('resize', size); };
  }, []);

  useEffect(() => { if (view) lenis.current?.stop(); else lenis.current?.start(); document.documentElement.classList.toggle('locked', !!view); }, [!!view]);

  const scrollTo = useCallback((to) => (lenis.current ? lenis.current.scrollTo(to, { duration: 1.6 }) : typeof to === 'number' ? scrollTo_(to) : document.querySelector(to)?.scrollIntoView()), []);
  // Menu links and skip buttons: a sheet of colour rises, the page jumps underneath, the sheet leaves.
  // This way nobody has to watch every section fly past.
  const go = useCallback((id) => {
    const target = document.getElementById(id), sheet = wipe.current;
    if (!target || busy.current) return;
    const jump = () => {
      const y = target.getBoundingClientRect().top + window.scrollY + 1;
      if (lenis.current) lenis.current.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
      ScrollTrigger.update();
    };
    if (calm) { jump(); return; }
    busy.current = true;
    gsap.timeline({ onComplete: () => { busy.current = false; } })
      .fromTo(sheet, { clipPath: 'inset(100% 0 0 0)', visibility: 'visible' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.42, ease: 'power3.inOut' })
      .add(jump)
      .to(sheet, { clipPath: 'inset(0 0 100% 0)', duration: 0.5, ease: 'power3.inOut' }, '+=0.12')
      .set(sheet, { visibility: 'hidden' });
  }, []);
  const shop = useMemo(() => ({
    tray, scrollTo,
    go,
    toggle: (id) => setTray((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id])),
    open: (item, el) => { const r = el.getBoundingClientRect(); opener.current = el.closest('button'); setView({ item, from: { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } }); },
  }), [tray, scrollTo, go]);

  return (
    <Shop.Provider value={shop}>
      <div className="backdrop" />
      <canvas className="stage" ref={canvas} aria-hidden="true" />
      <Nav />
      <main inert={!!view}>
        <Hero /><Finishes /><Wheel /><Tunnel /><BarDrop /><Susan /><Words /><Story /><Clients /><Quote />
      </main>
      <Footer />
      {!view && <Skip />}
      <div className="wipe" ref={wipe} aria-hidden="true" />
      {view && <Detail {...view} onSwap={(item) => setView({ ...view, item })} onClose={() => { setView(null); setTimeout(() => opener.current?.focus({ preventScroll: true }), 50); }} />}
      <Cursor />
    </Shop.Provider>
  );
}

function scrollTo_(y) { window.scrollTo(0, y); }

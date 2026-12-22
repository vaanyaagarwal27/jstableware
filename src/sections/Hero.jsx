import { useEffect, useRef } from 'react';
import { MetalFx } from 'metal-fx';
import { useTrack, paint, between, ease, useShop, calm, file } from '../lib.js';
import { scroll } from '../three/stage.js';

const lines = ['Great', 'hotel tables', 'start in', 'Moradabad'];

// Opening scene. The cutlery floats, then lays itself around a plate. The plate is a
// window onto the film, and it keeps growing until the film fills the screen.
export default function Hero() {
  const { go } = useShop();
  const film = useRef(null), rim = useRef(null), h1 = useRef(null), copy = useRef(null), say = useRef(null), video = useRef(null);

  const draw = (p) => {
    const h = between(p, 0, 0.72);
    scroll.hero = h;
    const W = innerWidth, H = innerHeight, base = W > H ? H * 0.262 : Math.min(W * 0.26, H * 0.19);
    const grow = Math.pow(between(h, 0.55, 0.97), 2.2);
    const r = base * ease(between(h, 0.14, 0.4)) + grow * Math.hypot(W, H) * 0.56;
    film.current.style.clipPath = `circle(${r}px at 50% 50%)`;
    film.current.style.visibility = r > 1 ? 'visible' : 'hidden';
    rim.current.style.transform = `translate(-50%,-50%) scale(${(r * 2.2) / 400})`;
    video.current.style.transform = `scale(${1.35 - 0.35 * grow})`;
    const off = between(h, 0.02, 0.3);
    [...h1.current.children].forEach((l, i) => {
      l.style.transform = `translate3d(${(i % 2 ? 1 : -1) * off * off * 70}vw,0,0)`;
      l.style.fontVariationSettings = `"wdth" ${112 - off * 37}`;
    });
    h1.current.style.opacity = 1 - between(h, 0.2, 0.32);
    copy.current.style.opacity = 1 - off * 2.5;
    copy.current.style.pointerEvents = off > 0.2 ? 'none' : 'auto';
    const s = between(p, 0.74, 0.84);
    say.current.style.opacity = s; say.current.style.transform = `translateY(${(1 - ease(s)) * 60}px)`;
  };
  const ref = useTrack(draw, () => { scroll.scene = 'hero'; paint('#053b34', '#eef3f1'); });

  // Only play the film while it can be seen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !calm ? video.current.play().catch(() => {}) : video.current.pause()));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section className="track hero" id="top" ref={ref}>
      <div className="pin behind">
        <h1 ref={h1} aria-label={lines.join(' ')}>{lines.map((l, i) => <span key={l} className="h1-line" aria-hidden="true"><span style={{ animationDelay: `${0.15 + i * 0.09}s` }}>{l}</span></span>)}</h1>
      </div>
      <div className="pin front">
        <div className="hero-copy" ref={copy}>
          <p>J.S. Tablewares supplies cutlery, chafing dishes and barware to hotels across India. A family business since 1969.</p>
          <div className="row">
            <MetalFx preset="gold" theme="dark" variant="button"><button className="btn" onClick={() => go('quote')}>Request a quote</button></MetalFx>
            <button className="btn line" onClick={() => go('finishes')}>See the finishes</button>
          </div>
        </div>
        <div className="rim" ref={rim} />
        <div className="film" ref={film}>
          <video ref={video} src={file('film.mp4')} poster={file('film.webp')} muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
          <p className="film-say" ref={say}>Made in the brass city. Laid out in dining rooms across India.</p>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useTrack, paint, useShop, src, calm } from '../lib.js';
import { scroll } from '../three/stage.js';
import { byRange } from '../data/products.js';

const items = byRange('table'), n = items.length;

// A lazy Susan. It turns with the scroll, and you can grab it and give it a push.
export default function Susan() {
  const { open } = useShop();
  const ring = useRef(null), disc = useRef(null), base = useRef(0), push = useRef({ a: 0, v: 0, x: null, moved: 0 });
  const [front, setFront] = useState(0);
  const ref = useTrack((p) => { base.current = p * Math.PI * 2 * 0.95; }, () => { scroll.scene = 'none'; paint('#f1dc72', '#02211d'); });

  useEffect(() => {
    let raf = 0, cur = 0, was = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const q = push.current;
      if (q.x === null) { q.a += q.v; q.v *= 0.955; }
      cur += (base.current + q.a - cur) * (calm ? 1 : 0.12);
      const W = innerWidth, H = innerHeight, wide = W > H, rx = wide ? W * 0.36 : W * 0.62, ry = wide ? H * 0.15 : H * 0.12;
      let best = 0, bd = -2;
      [...ring.current.children].forEach((el, i) => {
        const a = Math.PI / 2 - (i / n) * Math.PI * 2 + cur, d = Math.sin(a), k = 0.36 + 0.64 * Math.pow((d + 1) / 2, 1.7);
        el.style.transform = `translate(-50%,-88%) translate3d(${Math.cos(a) * rx}px,${d * ry}px,0) scale(${k})`;
        el.style.zIndex = Math.round((d + 1) * 100);
        el.style.filter = d < 0.6 ? `brightness(${0.72 + 0.28 * ((d + 1) / 1.6)})` : 'none';
        if (d > bd) { bd = d; best = i; }
      });
      disc.current.style.setProperty('--turn', `${(-cur * 180) / Math.PI}deg`);
      if (best !== was) { was = best; setFront(best); }
    };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(tick); });
    io.observe(ref.current);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const q = push.current;
  return (
    <section className="track susan" id="table" ref={ref}>
      <div className="pin front" data-cursor="Drag to turn"
        onPointerDown={(e) => { q.x = e.clientX; q.moved = 0; q.v = 0; }}
        onPointerMove={(e) => { if (q.x === null) return; if (!e.buttons) { q.x = null; return; } const d = (e.clientX - q.x) * -0.0042; q.a += d; q.v = d; q.moved += Math.abs(e.clientX - q.x); q.x = e.clientX; }}
        onPointerUp={() => { q.x = null; }} onPointerCancel={() => { q.x = null; }}>
        <div className="s-name" key={items[front].id}><h2>{items[front].name}</h2><p>{items[front].note}</p></div>
        <div className="s-table"><div className="s-disc" ref={disc} /><div className="s-ring" ref={ring}>
          {items.map((p) => (
            <button key={p.id} className="s-item" onClick={(e) => { if (q.moved < 8) open(p, e.currentTarget.firstChild); }} aria-label={`${p.name}, ${p.note}`}>
              <img src={src(p)} alt="" width={p.w} height={p.h} loading="lazy" draggable="false" style={{ '--ar': p.w / p.h }} />
            </button>
          ))}
        </div></div>
      </div>
    </section>
  );
}

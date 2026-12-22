import { useRef } from 'react';
import { useTrack, paint, useShop, src, between, clamp, ease } from '../lib.js';
import { scroll } from '../three/stage.js';
import { byRange } from '../data/products.js';

// Chafing dishes first, then copper, mixed so neighbours never look alike.
const all = byRange('holloware');
const items = [...all.filter((p) => /chaf|casserole/i.test(p.name)), ...all.filter((p) => !/chaf|casserole/i.test(p.name))];
const GAP = 900, LEAD = 0.2;

// The handi opens, the camera dives in, and the whole range comes flying out of it.
export default function Tunnel() {
  const { open } = useShop();
  const space = useRef(null), title = useRef(null), glow = useRef(null);

  const inside = useRef(false), at = useRef(0);
  // The 3D pot is only needed until the camera has gone through it.
  const stage = () => { scroll.scene = at.current < LEAD + 0.005 ? 'handi' : 'none'; };

  const draw = (p) => {
    scroll.handi = between(p, 0, LEAD);
    at.current = p;
    if (inside.current) stage();
    const t = between(p, 0.03, LEAD * 0.65);
    title.current.style.opacity = 1 - between(p, LEAD * 0.6, LEAD * 0.85);
    title.current.style.fontVariationSettings = `"wdth" ${75 + ease(t) * 50}`;
    const q = between(p, LEAD * 0.72, 1), cam = q * (items.length + 1.2) * GAP - GAP * 1.6;
    glow.current.style.opacity = between(p, LEAD * 0.7, LEAD) * 0.9;
    [...space.current.children].forEach((el, k) => {
      const z = cam - k * GAP, seen = z > -GAP * 4.2 && z < 440;
      el.style.visibility = seen && q > 0 ? 'visible' : 'hidden';
      if (!seen) return;
      const a = k * 2.39996, rad = 0.23 + (k % 3) * 0.035;
      const x = Math.cos(a) * rad * innerWidth * (innerWidth > innerHeight ? 1 : 0.55), y = Math.sin(a) * rad * innerHeight * 0.62;
      el.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,${z}px) rotate(${clamp(z / 900, -1, 1) * (k % 2 ? 7 : -7)}deg)`;
      el.style.opacity = between(z, -GAP * 4.2, -GAP * 2) * (1 - between(z, 240, 430));
      el.style.pointerEvents = z > -500 && z < 300 ? 'auto' : 'none';
      el.lastChild.style.opacity = between(z, -620, -160);
    });
  };
  const ref = useTrack(draw, () => { inside.current = true; stage(); paint('#02211d', '#eef3f1'); });

  return (
    <section className="track tunnel" id="holloware" ref={ref}>
      <div className="pin behind"><h2 className="mega" ref={title}>Holloware</h2></div>
      <div className="pin front">
        <div className="t-glow" ref={glow} />
        <div className="t-space" ref={space}>
          {items.map((p, k) => (
            <button key={p.id} className="t-item" style={{ zIndex: items.length - k }} onClick={(e) => open(p, e.currentTarget.firstChild)} data-cursor="Open">
              <img src={src(p)} alt="" width={p.w} height={p.h} loading="lazy" draggable="false" style={{ '--ar': p.w / p.h }} />
              <span><strong>{p.name}</strong>{p.note}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

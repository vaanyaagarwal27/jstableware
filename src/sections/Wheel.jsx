import { useRef, useState } from 'react';
import { useTrack, paint, useShop, src, clamp } from '../lib.js';
import { scroll } from '../three/stage.js';
import { byRange } from '../data/products.js';

const items = byRange('flatware'), n = items.length, step = 360 / n;

// Every cutlery pattern sits on the rim of one enormous wheel, most of it below the screen.
export default function Wheel() {
  const { open } = useShop();
  const wheel = useRef(null), now = useRef(0);
  const [i, setI] = useState(0);

  const draw = (p) => {
    const f = p * (n - 1);
    wheel.current.style.transform = `rotate(${-f * step}deg)`;
    [...wheel.current.children].forEach((el, k) => {
      const near = clamp(1 - Math.abs(k - f));
      el.style.setProperty('--s', 0.62 + near * near * 0.83);
      el.style.setProperty('--r', `${near * -(k - f) * 40}deg`);
      el.style.zIndex = near > 0.5 ? 2 : 1;
      el.style.visibility = Math.abs(k - f) < 7 ? 'visible' : 'hidden';
    });
    const r = Math.round(f);
    if (r !== now.current) { now.current = r; setI(r); }
  };
  const ref = useTrack(draw, () => { scroll.scene = 'none'; paint('#eef3f1', '#02211d'); });

  return (
    <section className="track wheel" id="flatware" ref={ref}>
      <div className="pin front">
        <div className="w-name" key={items[i].id}><h2>{items[i].name}</h2></div>
        <div className="w-rim" ref={wheel}>
          {items.map((p, k) => (
            <button key={p.id} className="w-item" style={{ '--a': `${k * step}deg` }} onClick={(e) => open(p, e.currentTarget.firstChild)} data-cursor="Open" aria-label={`${p.name}, ${p.note}`}>
              <img src={src(p)} alt="" width={p.w} height={p.h} loading={k < 5 ? 'eager' : 'lazy'} draggable="false" />
            </button>
          ))}
        </div>
        <div className="w-foot"><p>{items[i].note}</p><p>{items[i].code}</p></div>
      </div>
    </section>
  );
}

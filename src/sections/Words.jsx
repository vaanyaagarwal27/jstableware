import { useRef, useState } from 'react';
import { gsap, useTrack, paint, useShop, src } from '../lib.js';
import { scroll } from '../three/stage.js';
import { products } from '../data/products.js';

// The whole catalogue as one paragraph. Point at a name and the piece appears.
export default function Words() {
  const { open } = useShop();
  const [q, setQ] = useState('');
  const pic = useRef(null);
  const ref = useTrack(null, () => { scroll.scene = 'none'; paint('#eef3f1', '#02211d'); });
  const s = q.trim().toLowerCase().replace(/\s/g, '');
  const hit = (p) => !s || `${p.name}${p.code}${p.note}`.toLowerCase().replace(/\s/g, '').includes(s);
  const found = products.filter(hit).length;
  const show = (p, e) => {
    if (e.pointerType !== 'mouse') return;
    pic.current.src = src(p);
    gsap.killTweensOf(pic.current);
    gsap.set(pic.current, { x: e.clientX, y: e.clientY });
    gsap.fromTo(pic.current, { scale: 0.3, rotate: -20, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.8)' });
  };
  return (
    <section className="words" id="codes" ref={ref}>
      <div className="words-head">
        <label htmlFor="find">Know the name or code?</label>
        <input id="find" type="search" placeholder="Try 6168 or brass" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
        <p role="status">{s && !found ? 'Nothing here matches. Ask us, the full catalogue is much bigger.' : s ? `${found} matching` : `${products.length} pieces shown here, more in the full catalogue`}</p>
      </div>
      <p className={`words-run ${s ? 'searching' : ''}`} onPointerMove={(e) => gsap.to(pic.current, { x: e.clientX, y: e.clientY, duration: 0.5, ease: 'power3' })} onPointerLeave={() => gsap.to(pic.current, { scale: 0.3, opacity: 0, duration: 0.25 })}>
        {products.map((p) => <span key={p.id}><button className={hit(p) ? '' : 'dim'} onPointerEnter={(e) => show(p, e)} onClick={(e) => open(p, e.currentTarget)}>{p.name}</button> </span>)}
      </p>
      <img className="words-pic" ref={pic} src={src(products[0])} alt="" />
    </section>
  );
}

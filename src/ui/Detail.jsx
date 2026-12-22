import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap, useShop, src, calm } from '../lib.js';
import { byRange } from '../data/products.js';

const color = { flatware: ['#eef3f1', '#02211d'], holloware: ['#053b34', '#eef3f1'], barware: ['#0b7a6e', '#eef3f1'], table: ['#f1dc72', '#02211d'] };

// The piece you clicked flies to the middle while its colour floods out from where it was.
export default function Detail({ item, from, onClose, onSwap }) {
  const root = useRef(null), img = useRef(null), first = useRef(true), closing = useRef(false);
  const { tray, toggle } = useShop();
  const list = byRange(item.range), i = list.indexOf(item);
  const [bg, ink] = color[item.range];
  const added = tray.includes(item.id);

  useLayoutEffect(() => {
    const el = img.current, r = el.getBoundingClientRect();
    const x = from.x - (r.left + r.width / 2), y = from.y - (r.top + r.height / 2);
    if (first.current) {
      first.current = false;
      root.current.focus(); document.querySelector('.cursor')?.classList.remove('open');
      gsap.fromTo(root.current, { clipPath: `circle(0px at ${from.x}px ${from.y}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${from.x}px ${from.y}px)`, duration: calm ? 0 : 0.9, ease: 'power3.inOut', clearProps: 'clipPath' });
      gsap.fromTo(el, { x, y, scale: Math.max(0.1, from.w / r.width), rotate: from.rot || 0 }, { x: 0, y: 0, scale: 1, rotate: 0, duration: calm ? 0 : 1, ease: 'power3.inOut' });
    } else {
      gsap.fromTo(el, { x: innerWidth * 0.5, rotate: 25, opacity: 0 }, { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, duration: calm ? 0 : 0.7, ease: 'power3.out' });
    }
    gsap.fromTo(root.current.querySelectorAll('.d-in'), { yPercent: 110 }, { yPercent: 0, duration: 0.8, delay: calm ? 0 : 0.35, stagger: 0.06, ease: 'power4.out' });
  }, [item]);

  const close = () => {
    if (closing.current) return; closing.current = true;
    gsap.fromTo(root.current, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${from.x}px ${from.y}px)` }, { clipPath: `circle(0px at ${from.x}px ${from.y}px)`, duration: calm ? 0 : 0.6, ease: 'power3.inOut', onComplete: onClose });
  };
  const step = (d) => onSwap(list[(i + d + list.length) % list.length]);

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'Tab') { // keep keyboard focus inside while this is open
        const f = [...root.current.querySelectorAll('button')], a = document.activeElement;
        if (e.shiftKey && (a === f[0] || a === root.current)) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });

  return (
    <div className="detail" ref={root} role="dialog" aria-modal="true" aria-label={item.name} tabIndex={-1} style={{ background: bg, color: ink }} data-lenis-prevent
      onPointerMove={(e) => { if (!calm && e.pointerType === 'mouse') gsap.to(img.current.parentNode, { rotateY: (e.clientX / innerWidth - 0.5) * 24, rotateX: (0.5 - e.clientY / innerHeight) * 18, duration: 0.8 }); }}>
      <div className="d-name" aria-hidden="true"><span className="d-in" key={item.id} style={{ fontSize: `min(${Math.min(17, 150 / item.name.length)}vw, 34vh)` }}>{item.name}</span></div>
      <div className="d-stage"><img ref={img} src={src(item)} alt={item.name} width={item.w} height={item.h} /></div>
      <div className="d-foot">
        <div className="d-text"><h3>{item.name}</h3><p>{item.note}{item.code && <><br />Code {item.code}</>}</p></div>
        <div className="d-act">
          <button className="btn" onClick={() => toggle(item.id)} aria-pressed={added}>{added ? 'Remove from quote' : 'Add to quote'}</button>
          <button className="btn line" onClick={() => step(-1)}>Previous</button>
          <button className="btn line" onClick={() => step(1)}>Next</button>
        </div>
      </div>
      <button className="d-close" onClick={close}>Close</button>
    </div>
  );
}

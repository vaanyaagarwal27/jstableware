import { useRef } from 'react';
import { useTrack, paint, between, ease, file } from '../lib.js';
import { scroll } from '../three/stage.js';

// Outline of a spoon with the centre of its bowl at 0,0.
const SPOON = 'M0,-100 C52,-100 82,-54 82,-4 C82,52 48,88 20,104 C13,110 12,122 13,140 L20,420 C21,446 12,458 0,458 C-12,458 -21,446 -20,420 L-13,140 C-12,122 -13,110 -20,104 C-48,88 -82,52 -82,-4 C-82,-54 -52,-100 0,-100 Z';

// The workshop, first seen in the bowl of a spoon, then all around you.
export default function Story() {
  const cut = useRef(null), a = useRef(null), b = useRef(null), t1 = useRef(null), t2 = useRef(null), t3 = useRef(null), year = useRef(null), zoom = useRef(null), shade = useRef(null);
  const draw = (p) => {
    const W = innerWidth, H = innerHeight, g = Math.pow(between(p, 0.1, 0.46), 2.6);
    const s0 = (H / 640) * (W > H ? 1 : 0.86);
    cut.current.setAttribute('transform', `translate(${W / 2} ${H * (0.34 + 0.16 * ease(between(p, 0.1, 0.4)))}) rotate(${(1 - ease(between(p, 0, 0.36))) * 24}) scale(${s0 + g * (Math.hypot(W, H) / 74)})`);
    zoom.current.style.transform = `scale(${1.3 - 0.3 * between(p, 0, 0.9)})`;
    shade.current.style.opacity = between(p, 0.42, 0.5);
    b.current.style.opacity = between(p, 0.66, 0.74);
    const show = (el, i, o) => { const v = i * (1 - o); el.style.opacity = v; el.style.transform = `translateY(${(1 - i) * 50 - o * 50}px)`; };
    show(t1.current, 1, between(p, 0.1, 0.22));
    show(t2.current, ease(between(p, 0.44, 0.52)), ease(between(p, 0.62, 0.68)));
    show(t3.current, ease(between(p, 0.74, 0.82)), 0);
    year.current.textContent = Math.round(1969 + (new Date().getFullYear() - 1969) * between(p, 0.76, 0.96));
  };
  const ref = useTrack(draw, () => { scroll.scene = 'none'; paint('#053b34', '#eef3f1'); });
  return (
    <section className="track story" id="story" ref={ref}>
      <div className="pin front">
        <h2 className="story-t1 mega" ref={t1}><span>Made</span><span>by hand</span></h2>
        <svg className="story-svg" aria-hidden="true">
          <defs><clipPath id="spoon" clipPathUnits="userSpaceOnUse"><path ref={cut} d={SPOON} /></clipPath></defs>
          <g clipPath="url(#spoon)">
            <g ref={zoom} style={{ transformOrigin: '50% 50%' }}>
              <image ref={a} href={file('photos/engraving.webp')} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />
              <image ref={b} href={file('photos/chasing.webp')} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ opacity: 0 }} />
            </g>
          </g>
        </svg>
        <div className="story-shade" ref={shade} />
        <div className="story-t2" ref={t2}><h3>Every pattern starts as steel, a chisel and a steady hand.</h3><p>Moradabad is known as Pital Nagri, the brass city. We source directly from its workshops, with no distributor in between.</p></div>
        <div className="story-t3" ref={t3}><b ref={year}>1969</b><p>Late Shri O. P. Agrawal started the business in 1969. Three generations of the same family later, hotels still call us directly.</p></div>
      </div>
    </section>
  );
}

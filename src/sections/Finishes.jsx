import { useRef } from 'react';
import { gsap, useTrack, paint, clamp, ScrollTrigger, useShop } from '../lib.js';
import { finishes } from '../three/finishes.js';
import { scroll } from '../three/stage.js';

const last = finishes.length - 1;

// One set, eight finishes. Scrolling pours the next finish over the metal and repaints the room.
export default function Finishes() {
  const { scrollTo } = useShop();
  const list = useRef(null), note = useRef(null), now = useRef(-1), drag = useRef(null);

  const draw = (p) => {
    const f = clamp(p * last, 0, last);
    scroll.finish = f;
    const a = Math.floor(f), b = Math.min(a + 1, last), t = clamp((f - a - 0.3) / 0.4);
    if (scroll.scene === 'finish') paint(gsap.utils.interpolate(finishes[a].bg, finishes[b].bg, t), t < 0.5 ? finishes[a].ink : finishes[b].ink);
    const i = Math.round(f);
    list.current.style.transform = `translateY(${-f * (100 / finishes.length)}%)`;
    [...list.current.children].forEach((el, k) => {
      const d = Math.abs(k - f);
      el.style.opacity = d > 2.4 ? 0 : Math.max(0.16, 1 - d * 0.8);
      el.firstChild.style.fontVariationSettings = `"wdth" ${clamp(118 - d * 43, 75, 118)}`;
    });
    if (i !== now.current) { now.current = i; note.current.textContent = finishes[i].note; }
  };
  const ref = useTrack(draw, () => { scroll.scene = 'finish'; draw(scroll.finish / last); });

  const jump = (i) => { const st = ScrollTrigger.getAll().find((s) => s.trigger === ref.current && s.vars.end === 'bottom bottom'); scrollTo(st.start + ((st.end - st.start) * i) / last); };

  return (
    <section className="track finishes" id="finishes" ref={ref} aria-label="Finishes">
      <div className="pin front" data-cursor="Drag to spin"
        onPointerDown={(e) => { drag.current = e.clientX; }}
        onPointerMove={(e) => { if (drag.current !== null && e.buttons) { scroll.spin += (e.clientX - drag.current) * 0.011; drag.current = e.clientX; } }}
        onPointerUp={() => { drag.current = null; }}>
        <div className="f-window">
          <ul ref={list}>{finishes.map((f, i) => <li key={f.id}><button onClick={() => jump(i)}>{f.name}</button></li>)}</ul>
        </div>
        <p className="f-note" ref={note}>{finishes[0].note}</p>
      </div>
    </section>
  );
}

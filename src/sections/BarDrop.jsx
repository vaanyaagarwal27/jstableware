import { useEffect, useRef } from 'react';
import Matter from 'matter-js';
import { useTrack, paint, useShop, src, calm } from '../lib.js';
import { scroll } from '../three/stage.js';
import { byRange } from '../data/products.js';

const { Engine, Bodies, Body, Composite, Constraint } = Matter;
const items = byRange('barware');

// Real physics. Each cut-out is a solid body that falls, stacks, and can be picked up and thrown.
export default function BarDrop() {
  const { open } = useShop();
  const box = useRef(null);
  const ref = useTrack(null, () => { scroll.scene = 'none'; paint('#0b7a6e', '#eef3f1'); });

  useEffect(() => {
    const el = box.current, kids = [...el.querySelectorAll('.b-item')];
    const engine = Engine.create({ gravity: { y: 1.1 } });
    let bodies = [], walls = [], raf = 0, last = 0, held = null, W, H, started = false;

    const build = () => {
      W = el.clientWidth; H = el.clientHeight;
      Composite.clear(engine.world, false);
      const wall = (x, y, w, h) => Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.6 });
      walls = [wall(W / 2, H + 60, W * 3, 120), wall(-60, H / 2 - H, 120, H * 5), wall(W + 60, H / 2 - H, 120, H * 5)];
      const unit = Math.min(W * (W < 700 ? 0.27 : 0.165), H * 0.34);
      bodies = items.map((p, i) => {
        const tall = p.h / p.w > 1.9, k = tall ? (unit * 1.45) / p.h : unit / Math.max(p.w, p.h), w = p.w * k, h = p.h * k;
        kids[i].style.width = `${w}px`; kids[i].style.height = `${h}px`;
        const x = W * (0.12 + 0.76 * ((i * 0.618) % 1));
        // Bodies are a touch smaller than the picture so pieces look like they really rest on each other.
        const b = Bodies.rectangle(x, calm ? H - h / 2 : -200 - i * 190, w * 0.86, h * 0.94, { chamfer: { radius: Math.min(w, h) * 0.18 }, restitution: 0.28, friction: 0.5, frictionAir: 0.012, density: 0.0012 });
        Body.setAngle(b, calm ? 0 : (i % 2 ? 1 : -1) * (0.3 + (i % 4) * 0.25));
        return b;
      });
      Composite.add(engine.world, [...walls, ...bodies]);
    };
    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(33, t - (last || t - 16)); last = t;
      Engine.update(engine, dt / 2); Engine.update(engine, dt / 2);
      bodies.forEach((b, i) => { kids[i].style.transform = `translate(${b.position.x}px,${b.position.y}px) translate(-50%,-50%) rotate(${b.angle}rad)`; });
    };
    // Start dropping only when the section is properly on screen; stop working when it leaves.
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf); last = 0;
      if (e.isIntersecting) { if (!started) { started = true; build(); } raf = requestAnimationFrame(tick); }
    }, { threshold: 0.3 });
    io.observe(el);

    const at = (e) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const down = (e) => {
      const i = kids.indexOf(e.target.closest('.b-item')); if (i < 0) return;
      const p = at(e), b = bodies[i], dx = p.x - b.position.x, dy = p.y - b.position.y;
      held = { i, start: p, moved: 0, link: Constraint.create({ pointA: p, bodyB: b, pointB: { x: dx, y: dy }, stiffness: 0.12, damping: 0.12, length: 0 }) };
      Composite.add(engine.world, held.link); kids[i].setPointerCapture(e.pointerId);
    };
    const move = (e) => { if (!held) return; const p = at(e); held.moved = Math.max(held.moved, Math.hypot(p.x - held.start.x, p.y - held.start.y)); held.link.pointA = p; };
    const up = () => { if (!held) return; Composite.remove(engine.world, held.link); held.wasDrag = held.moved > 8; kids[held.i].dataset.drag = held.wasDrag ? '1' : ''; held = null; };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    let rt; const rs = () => { clearTimeout(rt); rt = setTimeout(() => started && el.clientWidth !== W && build(), 250); };
    addEventListener('resize', rs);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', rs); Engine.clear(engine); };
  }, []);

  return (
    <section className="bar" id="barware" ref={ref}>
      <div className="bar-box" ref={box}>
        <h2 className="mega">Barware</h2>
        <p className="bar-hint">Pick something up and throw it. Tap a piece to see it properly.</p>
        {items.map((p) => (
          <button key={p.id} className="b-item" data-cursor="Throw" aria-label={`${p.name}, ${p.note}`}
            onClick={(e) => { if (e.currentTarget.dataset.drag) { e.currentTarget.dataset.drag = ''; return; } open(p, e.currentTarget.firstChild); }}>
            <img src={src(p)} alt="" draggable="false" />
          </button>
        ))}
      </div>
    </section>
  );
}

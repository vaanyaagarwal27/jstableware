import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger, useShop } from '../lib.js';

// The long sections, and where their skip button leads.
const stops = {
  finishes: ['flatware', 'cutlery'],
  flatware: ['holloware', 'holloware'],
  holloware: ['barware', 'barware'],
  table: ['codes', 'all names'],
  story: ['clients', 'our hotels'],
};

// One button that appears inside any long section. It fills up as you move through the section,
// so it also shows how much is left.
export default function Skip() {
  const { go } = useShop();
  const [here, setHere] = useState(null);
  const btn = useRef(null);

  useEffect(() => {
    const all = Object.keys(stops).map((id) => ScrollTrigger.create({
      trigger: `#${id}`, start: 'top 30%', end: 'bottom 90%',
      onToggle: (st) => setHere((now) => (st.isActive ? id : now === id ? null : now)),
      onUpdate: (st) => btn.current.style.setProperty('--p', st.progress),
    }));
    return () => all.forEach((st) => st.kill());
  }, []);

  // Remember the last label so it does not vanish while the button fades out.
  const last = useRef('finishes');
  if (here) last.current = here;
  const [to, name] = stops[last.current];

  return (
    <button ref={btn} className={`skip ${here ? 'on' : ''}`} inert={!here} onClick={() => go(to)}>
      Skip to {name}
    </button>
  );
}

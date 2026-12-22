import { createContext, useContext, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// How far v has got between a and b, as 0 to 1.
export const between = (v, a, b) => clamp((v - a) / (b - a));
export const ease = (t) => t * t * (3 - 2 * t);

// Shared by every section: opening a piece, and the enquiry tray.
export const Shop = createContext(null);
export const useShop = () => useContext(Shop);

// Paints the page background and text colour. Sections call this as they arrive.
export function paint(bg, ink) {
  const s = document.documentElement.style;
  s.setProperty('--bg', bg); s.setProperty('--ink', ink);
}

// Runs `onScroll(progress)` while a tall section moves past. progress goes 0 to 1.
// `enter` runs whenever the section takes over the middle of the screen, from either side.
export function useTrack(onScroll, enter) {
  const ref = useRef(null);
  const fn = useRef(onScroll); fn.current = onScroll;
  const en = useRef(enter); en.current = enter;
  useEffect(() => {
    const a = ScrollTrigger.create({
      trigger: ref.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (st) => fn.current?.(st.progress), onRefresh: (st) => fn.current?.(st.progress),
    });
    const b = ScrollTrigger.create({
      trigger: ref.current, start: 'top 55%', end: 'bottom 55%',
      onToggle: (st) => st.isActive && en.current?.(),
    });
    if (b.isActive) en.current?.();
    return () => { a.kill(); b.kill(); };
  }, []);
  return ref;
}

export const PHONE = '919219595678';
export const EMAIL = 'js_rajat@yahoo.com';
export const file = (path) => import.meta.env.BASE_URL + path;
export const src = (p) => `${import.meta.env.BASE_URL}products/${p.id}.webp`;

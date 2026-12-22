import { LiquidMetal } from '@paper-design/shaders-react';
import { useEffect, useRef, useState } from 'react';
import { useTrack, paint, calm, EMAIL } from '../lib.js';
import { scroll } from '../three/stage.js';

// Liquid metal poured into the company name: the shader fills the box and the letters cut it out.
export default function Footer() {
  const [on, setOn] = useState(false);
  const word = useRef(null);
  const ref = useTrack(null, () => { scroll.scene = 'none'; paint('#02211d', '#eef3f1'); });
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '200px' });
    io.observe(word.current);
    return () => io.disconnect();
  }, []);
  return (
    <footer className="foot" ref={ref}>
      <div className="foot-info">
        <address>Sahu Street, Mandi Chowk<br />Bartan Bazaar, Moradabad<br />Uttar Pradesh 244001</address>
        <p><a href="tel:+919219595678">+91 92195 95678</a><br /><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        <p>© {new Date().getFullYear()} J.S. Tablewares</p>
      </div>
      <div className="foot-word" ref={word} role="img" aria-label="J.S. Tablewares">
        {on && <LiquidMetal className="foot-metal" shape="none" colorBack="#5d706c" colorTint="#ffffff" repetition={3} softness={0.25} shiftRed={0.12} shiftBlue={0.12} distortion={0.2} contour={0} angle={70} scale={1} speed={calm ? 0 : 0.7} maxPixelCount={900000} />}
        <svg viewBox="0 0 1000 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><mask id="word"><rect width="1000" height="150" fill="#fff" /><text x="500" y="118" textAnchor="middle" textLength="985" lengthAdjust="spacingAndGlyphs" fill="#000">J.S. Tablewares</text></mask></defs><rect x="-2" y="-2" width="1004" height="154" fill="#02211d" mask="url(#word)" /></svg>
      </div>
    </footer>
  );
}

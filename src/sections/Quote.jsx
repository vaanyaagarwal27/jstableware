import { useRef, useState } from 'react';
import { BorderBeam } from 'border-beam';
import { DistortionWave } from 'distortion-waves';
import { useTrack, paint, useShop, src, PHONE, EMAIL } from '../lib.js';
import { scroll } from '../three/stage.js';
import { products } from '../data/products.js';

// There is no server. The form writes a tidy message and opens it in WhatsApp or email.
export default function Quote() {
  const { tray, toggle, go } = useShop();
  const [f, setF] = useState({ hotel: '', name: '', phone: '', needs: '' });
  const [err, setErr] = useState({});
  const [sent, setSent] = useState(null);
  const button = useRef(null);
  const ref = useTrack(null, () => { scroll.scene = 'none'; paint('#0b7a6e', '#eef3f1'); });
  const picked = tray.map((id) => products.find((p) => p.id === id));

  const message = () => [
    'Hello J.S. Tablewares, I would like a quote.', '',
    `Hotel or business: ${f.hotel}`, `Name: ${f.name}`, `Phone: ${f.phone}`,
    ...(picked.length ? ['', 'Pieces:', ...picked.map((p) => `- ${p.name}${p.code ? ` (${p.code})` : ''}`)] : []),
    ...(f.needs ? ['', `Details: ${f.needs}`] : []),
  ].join('\n');

  const send = (how) => (e) => {
    e.preventDefault();
    const bad = {};
    if (!f.hotel.trim()) bad.hotel = 'Add your hotel or business name';
    if (!f.name.trim()) bad.name = 'Add your name';
    if (f.phone.replace(/\D/g, '').length < 10) bad.phone = 'Add a phone number with at least 10 digits';
    setErr(bad);
    const k = Object.keys(bad)[0];
    if (k) { document.getElementById(`q-${k}`).focus(); return; }
    const text = encodeURIComponent(message());
    const url = how === 'whatsapp' ? `https://wa.me/${PHONE}?text=${text}` : `mailto:${EMAIL}?subject=${encodeURIComponent(`Quote request: ${f.hotel}`)}&body=${text}`;
    if (how === 'whatsapp') window.open(url, '_blank', 'noopener');
    else window.location.href = url;
    setSent({ how, url });
  };
  const field = (id, label, props = {}) => (
    <div className="q-field">
      <label htmlFor={`q-${id}`}>{label}</label>
      <input id={`q-${id}`} value={f[id]} onChange={(e) => setF({ ...f, [id]: e.target.value })} aria-invalid={!!err[id]} aria-describedby={err[id] ? `e-${id}` : undefined} {...props} />
      {err[id] && <p className="q-err" id={`e-${id}`}>{err[id]}</p>}
    </div>
  );

  return (
    <section className="quote" id="quote" ref={ref}>
      <div className="q-left">
        <h2>Tell us what your tables need</h2>
        <p>We supply in bulk to hotels, restaurants and institutions. We do not sell single pieces.</p>
        <div className="q-plate" data-empty={!picked.length || undefined}>
          {picked.length ? picked.map((p, i) => {
            const a = i * 2.4, r = picked.length === 1 ? 0 : 11 + 21 * Math.sqrt(i / picked.length);
            return <button key={p.id} data-cursor="Remove" aria-label={`Remove ${p.name}`} onClick={() => toggle(p.id)} style={{ left: `${50 + Math.cos(a) * r}%`, top: `${50 + Math.sin(a) * r}%`, width: `${Math.max(17, 54 / Math.sqrt(picked.length))}%` }}><img src={src(p)} alt="" /></button>;
          }) : <p>Your plate is empty. <button onClick={() => go('flatware')}>Pick some pieces</button> or just describe what you need.</p>}
        </div>
      </div>
      <div className="q-right">
        <BorderBeam size="md" colorVariant="ocean" theme="dark" duration={5}>
          <div className="q-card">
            <DistortionWave revealed={!!sent} source={button} palette="green" type="vertical" style={{ borderRadius: 28, overflow: 'hidden' }}
              revealedContent={<div className="q-view q-done" aria-live="polite">{sent && <><h3>{sent.how === 'whatsapp' ? 'Now press send in WhatsApp' : 'Now press send in your email'}</h3><p>Your message is written and waiting. If nothing opened, use the button below or call +91 92195 95678.</p><div className="row"><a className="btn solid" href={sent.url} target="_blank" rel="noopener">{sent.how === 'whatsapp' ? 'Open WhatsApp' : 'Open email'}</a><button className="btn line" onClick={() => setSent(null)}>Back to the form</button></div></>}</div>}>
              <form className="q-view" onSubmit={send('whatsapp')} noValidate inert={!!sent}>
                {field('hotel', 'Hotel or business name', { autoComplete: 'organization' })}
                {field('name', 'Your name', { autoComplete: 'name' })}
                {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
                <div className="q-field"><label htmlFor="q-needs">Quantities, sizes, finishes (optional)</label><textarea id="q-needs" rows="3" value={f.needs} onChange={(e) => setF({ ...f, needs: e.target.value })} /></div>
                <div className="row"><button ref={button} className="btn solid" type="submit">Send on WhatsApp</button><button className="btn line" type="button" onClick={send('email')}>Send by email</button></div>
              </form>
            </DistortionWave>
          </div>
        </BorderBeam>
      </div>
    </section>
  );
}

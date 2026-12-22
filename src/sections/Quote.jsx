import { useRef, useState } from 'react';
import { BorderBeam } from 'border-beam';
import { DistortionWave } from 'distortion-waves';
import { useTrack, paint, useShop, src, PHONE, EMAIL } from '../lib.js';
import { scroll } from '../three/stage.js';
import { products } from '../data/products.js';
import { downloadOrderSheet } from '../orderSheet.js';

const TYPES = '.xlsx,.xls,.csv,.ods,.pdf,.doc,.docx,.jpg,.jpeg,.png,.webp';
const MAX_MB = 4;
const size = (b) => (b > 1e6 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

// Hotels already keep their list in Excel, so the plate takes the sheet itself.
// "Send" posts it to api/quote.js, which emails it to the business with the sheet attached.
export default function Quote() {
  const { tray, toggle, go } = useShop();
  const [f, setF] = useState({ hotel: '', name: '', phone: '', email: '', note: '' });
  const [file, setFile] = useState(null);
  const [over, setOver] = useState(false);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null); // 'sent', 'whatsapp' or 'failed'
  const button = useRef(null), picker = useRef(null), trap = useRef(null);
  const ref = useTrack(null, () => { scroll.scene = 'none'; paint('#0b7a6e', '#eef3f1'); });
  const picked = tray.map((id) => products.find((p) => p.id === id)).filter(Boolean);

  const take = (x) => {
    setOver(false);
    if (!x) return;
    if (!TYPES.split(',').some((t) => x.name.toLowerCase().endsWith(t))) { setErr({ ...err, file: 'That file type will not open here. Use Excel, CSV, PDF, Word or a photo.' }); return; }
    if (x.size > MAX_MB * 1048576) { setErr({ ...err, file: `That file is ${size(x.size)}. The limit is ${MAX_MB} MB, so please email it to ${EMAIL}.` }); return; }
    setErr({ ...err, file: undefined }); setFile(x);
  };

  const pieces = picked.map((p) => `${p.name}${p.code ? ` (${p.code})` : ''}`).join('\n');
  const message = () => [
    'Hello J.S. Tablewares, I would like a quotation.', '',
    `Hotel or business: ${f.hotel}`, `Name: ${f.name}`, `Phone: ${f.phone}`, ...(f.email ? [`Email: ${f.email}`] : []),
    ...(file ? ['', `My list is in the attached file: ${file.name}`] : []),
    ...(pieces ? ['', 'Pieces picked on the website:', pieces] : []),
    ...(f.note ? ['', f.note] : []),
  ].join('\n');
  const whatsapp = `https://wa.me/${PHONE}?text=${encodeURIComponent(message())}`;
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(`Quote request: ${f.hotel}`)}&body=${encodeURIComponent(message())}`;

  const check = () => {
    const bad = {};
    if (!file && !picked.length && !f.note.trim()) bad.file = 'Add your list first, or pick some pieces.';
    if (!f.hotel.trim()) bad.hotel = 'Add your hotel or business name';
    if (!f.name.trim()) bad.name = 'Add your name';
    if (f.phone.replace(/\D/g, '').length < 10) bad.phone = 'Add a phone number with at least 10 digits';
    if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) bad.email = 'Check this email address';
    setErr(bad);
    const k = ['hotel', 'name', 'phone', 'email', 'file'].find((x) => bad[x]);
    if (k) document.getElementById(`q-${k}`).focus();
    return !k;
  };

  const send = async (e) => {
    e.preventDefault();
    if (busy || !check()) return;
    setBusy(true);
    const body = new FormData();
    Object.entries(f).forEach(([k, v]) => body.append(k, v));
    body.append('pieces', pieces); body.append('website', trap.current.value);
    if (file) body.append('file', file);
    let ok = false;
    try { const r = await fetch('/api/quote', { method: 'POST', body }); ok = r.ok && (await r.json()).ok === true; } catch { /* offline, or not set up */ }
    setBusy(false); setDone(ok ? 'sent' : 'failed');
  };

  // Phones can hand the sheet straight to WhatsApp. Laptops cannot, so there we open the chat and say what to attach.
  const viaWhatsApp = async () => {
    if (!check()) return;
    if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], text: message() }); setDone('whatsapp'); return; } catch (x) { if (x.name === 'AbortError') return; }
    }
    window.open(whatsapp, '_blank', 'noopener'); setDone('whatsapp');
  };

  const field = (id, label, props = {}) => (
    <div className="q-field">
      <label htmlFor={`q-${id}`}>{label}</label>
      <input id={`q-${id}`} value={f[id]} onChange={(e) => setF({ ...f, [id]: e.target.value })} aria-invalid={!!err[id]} aria-describedby={err[id] ? `e-${id}` : undefined} {...props} />
      {err[id] && <p className="q-err" id={`e-${id}`}>{err[id]}</p>}
    </div>
  );

  const after = done && {
    sent: { h: 'We have your list', p: `We will send your quotation to ${f.email.trim() || f.phone}. For anything urgent, call +91 92195 95678.` },
    whatsapp: { h: 'Now press send in WhatsApp', p: file ? `If ${file.name} is not in the chat yet, attach it before you send.` : 'Your message is written and waiting in the chat.' },
    failed: { h: 'Please send it from your email', p: `Sending from this page is not working right now, and your list has not reached us. Open the email below${file ? `, attach ${file.name}` : ''} and press send.` },
  }[done];

  return (
    <section className="quote" id="quote" ref={ref}>
      <div className="q-left">
        <h2>Send us your Excel sheet</h2>
        <p>Drop your purchase list on the plate, in whatever format your hotel uses. We reply with a quotation. Bulk and institutional orders only.</p>

        <div className={`q-plate ${over ? 'over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); }} onDrop={(e) => { e.preventDefault(); take(e.dataTransfer.files[0]); }}>
          {picked.map((p, i) => {
            const a = i * 2.4 + 0.6, r = 33 + (i % 2) * 5;
            return <button key={p.id} className="q-piece" data-cursor="Remove" aria-label={`Remove ${p.name}`} onClick={() => toggle(p.id)} style={{ left: `${50 + Math.cos(a) * r}%`, top: `${50 + Math.sin(a) * r}%`, width: `${Math.max(13, 25 - picked.length)}%` }}><img src={src(p)} alt="" /></button>;
          })}
          {file ? (
            <div className="q-sheet" key={file.name}>
              <span className="q-grid" aria-hidden="true" />
              <strong>{file.name}</strong><span>{size(file.size)}</span>
              <button onClick={() => { setFile(null); picker.current.value = ''; }}>Remove</button>
            </div>
          ) : (
            <div className="q-drop">
              <p>{over ? 'Let go to add it' : 'Drop your sheet here'}</p>
              <button className="btn" id="q-file" onClick={() => picker.current.click()} aria-describedby="q-types">Choose a file</button>
              <span id="q-types">Excel, CSV, PDF, Word or a photo</span>
            </div>
          )}
          <input ref={picker} type="file" accept={TYPES} hidden onChange={(e) => take(e.target.files[0])} />
        </div>
        {err.file && <p className="q-err" role="alert">{err.file}</p>}

        <p className="q-none">No list yet? <button onClick={() => downloadOrderSheet(picked.length ? picked : products)}>Download our order sheet</button> {picked.length ? `with your ${picked.length} ${picked.length === 1 ? 'piece' : 'pieces'} filled in` : 'with every code on this site'}, add your quantities and drop it here{picked.length ? '.' : <>. Or <button onClick={() => go('flatware')}>pick some pieces</button> first.</>}</p>
      </div>

      <div className="q-right">
        <BorderBeam size="md" colorVariant="ocean" theme="dark" duration={5}>
          <div className="q-card">
            <DistortionWave revealed={!!done} source={button} palette="green" type="vertical" style={{ borderRadius: 28, overflow: 'hidden' }}
              revealedContent={<div className="q-view q-done" aria-live="polite">{after && <>
                <h3>{after.h}</h3><p>{after.p}</p>
                <div className="row">
                  {done === 'failed' && <a className="btn solid" href={mail}>Open email</a>}
                  {done !== 'sent' && <a className={`btn ${done === 'failed' ? 'line' : 'solid'}`} href={whatsapp} target="_blank" rel="noopener">Open WhatsApp</a>}
                  <button className="btn line" onClick={() => { if (done === 'sent') { setFile(null); picker.current.value = ''; setF({ ...f, note: '' }); } setDone(null); }}>{done === 'sent' ? 'Send another list' : 'Back to the form'}</button>
                </div></>}</div>}>
              <form className="q-view" onSubmit={send} noValidate inert={!!done}>
                {field('hotel', 'Hotel or business name', { autoComplete: 'organization' })}
                {field('name', 'Your name', { autoComplete: 'name' })}
                {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
                {field('email', 'Email for the quotation (optional)', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
                {field('note', 'Delivery date or anything else (optional)')}
                <input ref={trap} className="q-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <div className="row"><button ref={button} className="btn solid" type="submit" aria-disabled={busy}>{busy ? 'Sending' : 'Send for quotation'}</button><button className="btn line" type="button" onClick={viaWhatsApp}>Use WhatsApp</button></div>
              </form>
            </DistortionWave>
          </div>
        </BorderBeam>
      </div>
    </section>
  );
}

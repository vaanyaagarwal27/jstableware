// Runs on Vercel, not in the browser. It takes the quote form (with the buyer's Excel sheet)
// and emails it to the business through Resend, with the sheet attached.
//
// Settings live in Vercel > Project > Settings > Environment Variables:
//   RESEND_API_KEY   the key from resend.com (required)
//   QUOTE_TO         who receives the enquiries (required)
//   QUOTE_FROM       the sender, once a domain is verified in Resend (optional)

const MAX_BYTES = 4 * 1024 * 1024; // Vercel refuses requests above 4.5 MB
const TYPES = /\.(xlsx|xls|csv|ods|pdf|docx?|jpe?g|png|webp)$/i;

const reply = (status, body) => Response.json(body, { status });
const clean = (v, max) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);
const html = (v) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function POST(request) {
  const { RESEND_API_KEY, QUOTE_TO, QUOTE_FROM = 'J.S. Tablewares website <onboarding@resend.dev>' } = process.env;
  // Not set up yet: the page sees this and offers email or WhatsApp instead.
  if (!RESEND_API_KEY || !QUOTE_TO) return reply(503, { ok: false, reason: 'not-configured' });

  let form;
  try { form = await request.formData(); } catch { return reply(400, { ok: false, reason: 'bad-form' }); }

  // People never see this field, so anything in it was typed by a spam bot.
  if (form.get('website')) return reply(200, { ok: true });

  const hotel = clean(form.get('hotel'), 120), name = clean(form.get('name'), 80);
  const phone = clean(form.get('phone'), 30), email = clean(form.get('email'), 120);
  const note = String(form.get('note') ?? '').trim().slice(0, 2000);
  const pieces = String(form.get('pieces') ?? '').trim().slice(0, 6000);
  if (!hotel || !name || phone.replace(/\D/g, '').length < 10) return reply(400, { ok: false, reason: 'missing-fields' });

  const file = form.get('file');
  const attachments = [];
  if (file && typeof file === 'object' && file.size) {
    if (file.size > MAX_BYTES) return reply(413, { ok: false, reason: 'too-big' });
    if (!TYPES.test(file.name)) return reply(415, { ok: false, reason: 'file-type' });
    attachments.push({ filename: clean(file.name, 120), content: Buffer.from(await file.arrayBuffer()).toString('base64') });
  }

  const row = (k, v) => (v ? `<p><b>${k}</b><br>${html(v).replace(/\n/g, '<br>')}</p>` : '');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: QUOTE_FROM,
      to: [QUOTE_TO],
      // Pressing Reply in the inbox answers the buyer directly.
      ...(/^\S+@\S+\.\S+$/.test(email) && { reply_to: email }),
      subject: `Quote request: ${hotel}`,
      html: row('Hotel or business', hotel) + row('Name', name) + row('Phone', phone) + row('Email', email)
        + row('Sheet', attachments[0] ? `${attachments[0].filename} (attached)` : '') + row('Pieces picked on the website', pieces) + row('Note', note),
      attachments,
    }),
  });
  if (!res.ok) { console.error('Resend refused the email', res.status, await res.text()); return reply(502, { ok: false, reason: 'email-failed' }); }
  return reply(200, { ok: true });
}

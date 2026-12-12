/* Tools 31, 32, 39 — Invoice Generator, Receipt Generator, Email Signature.
 * Everything is built locally; downloads are standalone HTML you can print
 * to PDF from the browser (no fake PDF claim). */
import { copyText, downloadFile, esc } from '../ui.js';

export function parseItems(text) {
  const items = [];
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split('|').map(s => s.trim());
    if (parts.length < 3) throw new Error('Each item line must look like: Description | quantity | price');
    const qty = Number(parts[1]);
    const price = Number(parts[2]);
    if (!parts[0]) throw new Error('An item is missing its description.');
    if (!Number.isFinite(qty) || qty <= 0) throw new Error('Quantity must be more than zero: ' + parts[0]);
    if (!Number.isFinite(price) || price < 0) throw new Error('Price cannot be negative: ' + parts[0]);
    items.push({ desc: parts[0], qty, price, total: qty * price });
  }
  if (!items.length) throw new Error('Add at least one item line.');
  return items;
}

export function calcInvoice(items, taxPct = 0, discountPct = 0, paid = 0) {
  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const discount = subtotal * (discountPct / 100);
  const taxable = subtotal - discount;
  const tax = taxable * (taxPct / 100);
  const total = taxable + tax;
  return { subtotal, discount, tax, total, balance: total - paid };
}

export function money(n, currency = 'Rs') {
  return currency + ' ' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function buildInvoiceHtml(d) {
  const rows = d.items.map(i => `<tr><td>${esc(i.desc)}</td><td style="text-align:right">${i.qty}</td><td style="text-align:right">${money(i.price, d.currency)}</td><td style="text-align:right">${money(i.total, d.currency)}</td></tr>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${esc(d.number)}</title>
<style>body{font-family:Arial,sans-serif;color:#111;max-width:760px;margin:40px auto;padding:0 20px}h1{color:#065f46}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border-bottom:1px solid #ddd;padding:9px;text-align:left}th{background:#ecfdf5}.totals{margin-left:auto;width:300px}.totals td{border:none}.grand{font-weight:bold;font-size:18px;color:#065f46}.foot{margin-top:36px;color:#666;font-size:12px}</style></head><body>
<h1>INVOICE ${esc(d.number)}</h1>
<p><strong>From:</strong> ${esc(d.from)}<br><strong>Billed to:</strong> ${esc(d.to)}<br><strong>Date:</strong> ${esc(d.date)}${d.due ? `<br><strong>Due:</strong> ${esc(d.due)}` : ''}</p>
<table><tr><th>Description</th><th style="text-align:right">Qty</th><th style="text-align:right">Price</th><th style="text-align:right">Total</th></tr>${rows}</table>
<table class="totals">
<tr><td>Subtotal</td><td style="text-align:right">${money(d.calc.subtotal, d.currency)}</td></tr>
${d.calc.discount ? `<tr><td>Discount</td><td style="text-align:right">-${money(d.calc.discount, d.currency)}</td></tr>` : ''}
${d.calc.tax ? `<tr><td>Tax</td><td style="text-align:right">${money(d.calc.tax, d.currency)}</td></tr>` : ''}
<tr class="grand"><td>Total</td><td style="text-align:right">${money(d.calc.total, d.currency)}</td></tr>
${d.paid ? `<tr><td>Paid</td><td style="text-align:right">${money(d.paid, d.currency)}</td></tr><tr><td><strong>Balance due</strong></td><td style="text-align:right"><strong>${money(d.calc.balance, d.currency)}</strong></td></tr>` : ''}
</table>
${d.notes ? `<p>${esc(d.notes)}</p>` : ''}
<p class="foot">Created with NEXORA — Developed by M Atta Ur Rehman Khan · WhatsApp: 0348-2678524</p>
</body></html>`;
}

export const invoiceMeta = { id: 'invoice-generator', name: 'Invoice Generator', category: 'productivity', icon: 'note', desc: 'Build a clean invoice locally and download it as printable HTML (print to PDF from your browser).' };

export function mountInvoice(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="inv-from">Your name / business</label><input id="inv-from" value="M Atta Ur Rehman Khan"></div>
      <div><label for="inv-to">Billed to</label><input id="inv-to" placeholder="Client name"></div>
    </div>
    <div class="row">
      <div><label for="inv-num">Invoice number</label><input id="inv-num" value="INV-001"></div>
      <div><label for="inv-date">Date</label><input type="date" id="inv-date"></div>
      <div><label for="inv-due">Due date (optional)</label><input type="date" id="inv-due"></div>
      <div><label for="inv-cur">Currency label</label><input id="inv-cur" value="Rs"></div>
    </div>
    <label for="inv-items">Items — one per line: Description | quantity | price</label>
    <textarea id="inv-items" rows="4">Website design | 1 | 25000
SEO setup | 1 | 10000</textarea>
    <div class="row">
      <div><label for="inv-tax">Tax %</label><input type="number" id="inv-tax" value="0" min="0" step="any"></div>
      <div><label for="inv-disc">Discount %</label><input type="number" id="inv-disc" value="0" min="0" max="100" step="any"></div>
      <div><label for="inv-paid">Already paid</label><input type="number" id="inv-paid" value="0" min="0" step="any"></div>
    </div>
    <label for="inv-notes">Notes (optional)</label><input id="inv-notes" placeholder="Payment details, thank-you note…">
    <div class="btn-row"><button class="btn primary" id="inv-run">Calculate</button>
      <button class="btn gold" id="inv-dl">Download Invoice (HTML)</button></div>
    <div id="inv-out" class="result-box plain" aria-live="polite">Totals appear here.</div>
    <p class="muted">Open the downloaded file and use Print → Save as PDF if you need a PDF. Nothing leaves your browser.</p>`;
  el.querySelector('#inv-date').value = new Date().toISOString().slice(0, 10);
  const out = el.querySelector('#inv-out');
  function collect() {
    const items = parseItems(el.querySelector('#inv-items').value);
    const tax = Number(el.querySelector('#inv-tax').value) || 0;
    const disc = Number(el.querySelector('#inv-disc').value) || 0;
    const paid = Number(el.querySelector('#inv-paid').value) || 0;
    if (disc < 0 || disc > 100) throw new Error('Discount must be between 0 and 100%.');
    if (tax < 0) throw new Error('Tax cannot be negative.');
    return {
      from: el.querySelector('#inv-from').value.trim() || '—',
      to: el.querySelector('#inv-to').value.trim() || '—',
      number: el.querySelector('#inv-num').value.trim() || 'INV-001',
      date: el.querySelector('#inv-date').value,
      due: el.querySelector('#inv-due').value,
      currency: el.querySelector('#inv-cur').value.trim() || 'Rs',
      notes: el.querySelector('#inv-notes').value.trim(),
      items, paid, calc: calcInvoice(items, tax, disc, paid),
    };
  }
  function run() {
    try {
      const d = collect();
      out.textContent = `Subtotal ${money(d.calc.subtotal, d.currency)} · Discount ${money(d.calc.discount, d.currency)} · Tax ${money(d.calc.tax, d.currency)} · Total ${money(d.calc.total, d.currency)} · Balance due ${money(d.calc.balance, d.currency)}`;
      return d;
    } catch (e) { out.textContent = e.message; return null; }
  }
  el.querySelector('#inv-run').addEventListener('click', run);
  el.querySelector('#inv-dl').addEventListener('click', () => {
    const d = run(); if (!d) return;
    downloadFile('invoice-' + d.number.replace(/[^\w-]+/g, '-') + '.html', buildInvoiceHtml(d), 'text/html');
  });
  run();
}

/* ---- Receipt ---- */
export function buildReceiptText(d) {
  return [
    'RECEIPT ' + d.number,
    'Date: ' + d.date,
    'Received from: ' + d.from,
    'Amount: ' + money(d.amount, d.currency),
    'For: ' + d.purpose,
    'Payment method: ' + d.method,
    'Received by: ' + d.by,
    '',
    'Thank you for your payment.',
  ].join('\n');
}

export const receiptMeta = { id: 'receipt-generator', name: 'Receipt Generator', category: 'productivity', icon: 'check', desc: 'Create a simple payment receipt and download or copy it.' };

export function mountReceipt(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="rc-from">Received from</label><input id="rc-from" placeholder="Payer name"></div>
      <div><label for="rc-by">Received by</label><input id="rc-by" value="M Atta Ur Rehman Khan"></div>
    </div>
    <div class="row">
      <div><label for="rc-amt">Amount</label><input type="number" id="rc-amt" value="10000" min="0" step="any"></div>
      <div><label for="rc-cur">Currency label</label><input id="rc-cur" value="Rs"></div>
      <div><label for="rc-num">Receipt number</label><input id="rc-num" value="RC-001"></div>
      <div><label for="rc-date">Date</label><input type="date" id="rc-date"></div>
    </div>
    <label for="rc-for">For (what the payment was for)</label><input id="rc-for" placeholder="Website design advance">
    <label for="rc-method">Payment method</label>
    <select id="rc-method"><option>Cash</option><option>Bank transfer</option><option>Easypaisa</option><option>JazzCash</option><option>Card</option><option>Other</option></select>
    <div class="btn-row"><button class="btn primary" id="rc-run">Make Receipt</button>
      <button class="btn" id="rc-copy">Copy</button>
      <button class="btn gold" id="rc-dl">Download (.txt)</button></div>
    <div id="rc-out" class="result-box" aria-live="polite">Receipt appears here.</div>`;
  el.querySelector('#rc-date').value = new Date().toISOString().slice(0, 10);
  const out = el.querySelector('#rc-out');
  function run() {
    const amount = Number(el.querySelector('#rc-amt').value);
    if (!Number.isFinite(amount) || amount <= 0) { out.textContent = 'Enter an amount greater than zero.'; return null; }
    const d = {
      from: el.querySelector('#rc-from').value.trim() || '—',
      by: el.querySelector('#rc-by').value.trim() || '—',
      amount, currency: el.querySelector('#rc-cur').value.trim() || 'Rs',
      number: el.querySelector('#rc-num').value.trim() || 'RC-001',
      date: el.querySelector('#rc-date').value,
      purpose: el.querySelector('#rc-for').value.trim() || '—',
      method: el.querySelector('#rc-method').value,
    };
    out.textContent = buildReceiptText(d);
    return d;
  }
  el.querySelector('#rc-run').addEventListener('click', run);
  el.querySelector('#rc-copy').addEventListener('click', e => { if (run()) copyText(out.textContent, e.currentTarget); });
  el.querySelector('#rc-dl').addEventListener('click', () => { const d = run(); if (d) downloadFile('receipt-' + d.number.replace(/[^\w-]+/g, '-') + '.txt', out.textContent); });
  run();
}

/* ---- Email signature ---- */
export function buildSignatureHtml(d) {
  const color = /^#[0-9a-fA-F]{6}$/.test(d.color || '') ? d.color : '#065f46';
  const line = (label, value, href) => value
    ? `<div style="font-size:13px;color:#444">${label ? `<span style="color:${color};font-weight:bold">${label}</span> ` : ''}${href ? `<a href="${esc(href)}" style="color:#444;text-decoration:none">${esc(value)}</a>` : esc(value)}</div>` : '';
  const website = (d.website || '').trim();
  const websiteHref = website ? (/^https?:\/\//i.test(website) ? website : 'https://' + website) : '';
  return `<table cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;border-left:4px solid ${color};padding-left:12px"><tr><td style="padding-left:12px">
<div style="font-size:17px;font-weight:bold;color:#111">${esc(d.name || 'Your Name')}</div>
${d.title ? `<div style="font-size:13px;color:${color};font-weight:bold">${esc(d.title)}${d.company ? ' · ' + esc(d.company) : ''}</div>` : (d.company ? `<div style="font-size:13px;color:${color};font-weight:bold">${esc(d.company)}</div>` : '')}
${line('Phone:', d.phone, d.phone ? 'tel:' + d.phone.replace(/[^\d+]/g, '') : '')}
${line('Email:', d.email, d.email ? 'mailto:' + d.email : '')}
${line('Web:', website, websiteHref)}
${d.tagline ? `<div style="font-size:12px;color:#777;font-style:italic;margin-top:4px">${esc(d.tagline)}</div>` : ''}
</td></tr></table>`;
}

export const signatureMeta = { id: 'email-signature-generator', name: 'Business Email Signature Generator', category: 'productivity', icon: 'text', desc: 'Design a clean HTML email signature with live preview, copy and download.' };

export function mountSignature(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="sg-name">Full name</label><input id="sg-name" value="M Atta Ur Rehman Khan"></div>
      <div><label for="sg-title">Job title</label><input id="sg-title" placeholder="Web Developer & SEO Specialist"></div>
    </div>
    <div class="row">
      <div><label for="sg-company">Company / brand</label><input id="sg-company" placeholder="Optional"></div>
      <div><label for="sg-phone">Phone / WhatsApp</label><input id="sg-phone" value="0348-2678524"></div>
    </div>
    <div class="row">
      <div><label for="sg-email">Email</label><input id="sg-email" placeholder="you@example.com"></div>
      <div><label for="sg-web">Website</label><input id="sg-web" placeholder="example.com"></div>
      <div><label for="sg-color">Accent colour</label><input type="color" id="sg-color" value="#065f46"></div>
    </div>
    <label for="sg-tag">Tagline (optional)</label><input id="sg-tag" placeholder="Every job is done with complete honesty and delivered with proof of the work.">
    <div class="btn-row"><button class="btn primary" id="sg-copy">Copy HTML</button>
      <button class="btn gold" id="sg-dl">Download Signature (.html)</button></div>
    <p class="muted">Preview:</p>
    <div id="sg-preview" class="result-box plain" style="background:#fff;color:#111"></div>
    <p class="muted">Paste the HTML into Gmail/Outlook signature settings (or open the file, select all, copy, and paste into the signature box).</p>`;
  const preview = el.querySelector('#sg-preview');
  function collect() {
    return {
      name: el.querySelector('#sg-name').value.trim(),
      title: el.querySelector('#sg-title').value.trim(),
      company: el.querySelector('#sg-company').value.trim(),
      phone: el.querySelector('#sg-phone').value.trim(),
      email: el.querySelector('#sg-email').value.trim(),
      website: el.querySelector('#sg-web').value.trim(),
      color: el.querySelector('#sg-color').value,
      tagline: el.querySelector('#sg-tag').value.trim(),
    };
  }
  function run() { preview.innerHTML = buildSignatureHtml(collect()); }
  el.querySelectorAll('input').forEach(i => i.addEventListener('input', run));
  el.querySelector('#sg-copy').addEventListener('click', e => copyText(buildSignatureHtml(collect()), e.currentTarget));
  el.querySelector('#sg-dl').addEventListener('click', () => downloadFile('email-signature.html', buildSignatureHtml(collect()), 'text/html'));
  run();
}

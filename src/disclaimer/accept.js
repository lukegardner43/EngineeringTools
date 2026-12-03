/* Engineering Tools: the disclaimer a user agrees to before using a tool, and the record of it on what the tool puts out.
   On the first visit (and again after 12 months, or when VER changes because the wording has) the tool is covered by the
   disclaimer until the user agrees. The agreement is kept in this browser (localStorage, and a cookie where the page's
   address allows one), so every tool opened in the same browser knows it. From then on its date goes on all the output:
   - the printed A4 sheet: a line at the foot of every page (the page's bottom margin, @page @bottom-left, where the
     browser draws page margin boxes) and the full statement under the printed disclaimer (before the user agrees,
     printing gives only a note saying to agree first);
   - a PDF the page makes (jsPDF): the line at the foot of every page;
   - a full calculation opened in a new window to print: the same as the printed sheet;
   - CalcPad: a first line in the copied text and in every .perega check (CalcScript reads window.ET_ACCEPT_LINE).
   Source: src/disclaimer/accept.js. python3 src/disclaimer/apply.py puts it into every tool page (between
   <!-- @@ACCEPT --> markers, replacing an older copy) and lets CalcScript read the line. */
(() => {
  'use strict';
  const KEY = 'et-disclaimer', VER = 1, DAY = 864e5, KEEP = 365;   // the wording's version; days an agreement is kept
  const DISC = 'These tools are provided as an aid to design, without warranty of any kind. The author accepts no responsibility for errors in the tools or in their results, or for any use made of them. It is the responsibility of a competent structural engineer with relevant experience to check and approve all calculations before they are used. Check every result as if it had been produced by a trainee engineer with little or no engineering experience.';
  const CONFIRM = who => `that ${who} are, or work under, a competent structural engineer, and that these calculations will be checked and approved before they are used`;
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const pad = n => String(n).padStart(2, '0');
  const long = t => { const d = new Date(t); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} at ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- the agreement, kept in this browser ----------
  const valid = s => !!s && s.v === VER && typeof s.at === 'number' && Date.now() - s.at < KEEP * DAY && s.at < Date.now() + DAY;
  function read() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (valid(s)) return s; } catch (e) { /* storage blocked */ }
    try { const m = document.cookie.match(/(?:^|;\s*)et-disclaimer=([^;]+)/); if (m) { const s = JSON.parse(decodeURIComponent(m[1])); if (valid(s)) return s; } } catch (e) { /* no cookies here */ }
    return null;
  }
  function keep(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage blocked: the agreement lasts for this page */ }
    try { document.cookie = `${KEY}=${encodeURIComponent(JSON.stringify(s))}; max-age=${KEEP * 86400}; path=/; SameSite=Lax`; } catch (e) { /* none */ }
  }
  let acc = read();
  const line = () => acc ? `Disclaimer accepted in this browser on ${long(acc.at)}: the user confirmed ${CONFIRM('they')}.` : '';
  // the short form at the foot of every page
  const foot = () => acc ? `Disclaimer accepted in this browser on ${long(acc.at)}: calculations to be checked and approved by a competent structural engineer before use.` : '';
  const pageCSS = () => acc ? `@page{@bottom-left{content:"${foot()}";font:6.5pt Arial,Helvetica,sans-serif;color:#333;vertical-align:middle;}}` : '';
  window.ET_ACCEPT_LINE = line;   // CalcScript's CalcPad text and .perega files start with it

  // ---------- the look ----------
  const CSS = `
.et-gate{position:fixed;inset:0;z-index:2147483000;background:rgba(17,20,24,.55);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;}
.et-gate .et-card{box-sizing:border-box;background:#fff;color:#111;max-width:560px;width:100%;margin:auto;border-radius:10px;padding:24px 24px 20px;box-shadow:0 12px 40px rgba(0,0,0,.28);font-family:'IBM Plex Sans',system-ui,-apple-system,'Segoe UI',Arial,sans-serif;font-size:14px;line-height:1.55;text-align:left;}
.et-gate h2{font-size:20px;font-weight:600;line-height:1.3;margin:0 0 10px;padding:0;border:0;color:#111;letter-spacing:0;text-transform:none;}
.et-gate p{margin:0 0 10px;color:#111;font-size:14px;}
.et-gate p.et-confirm{font-weight:600;}
.et-gate p.et-note{color:#5f6368;font-size:13px;margin:0;}
.et-gate .et-acts{display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:18px;}
.et-gate button.et-ok{appearance:none;-webkit-appearance:none;border:0;border-radius:6px;background:#1d1f20;color:#fff;font-family:inherit;font-size:15px;font-weight:600;line-height:1;height:40px;padding:0 22px;margin:0;cursor:pointer;text-transform:none;letter-spacing:0;}
.et-gate button.et-ok:hover{background:#000;}
.et-gate button.et-ok:focus-visible,.et-gate a:focus-visible{outline:2px solid #1d5fbf;outline-offset:2px;}
.et-gate a.et-back{color:#5f6368;font-size:14px;}
.et-acc{display:block;margin-top:6px;}
@media print{
  .et-gate{display:none!important;}
  .et-acc{display:block!important;font-weight:bold;}
  html.et-noacc body > *{display:none!important;}
  html.et-noacc body::before{content:"Agree to the disclaimer on the tool's page to print this calculation.";display:block;font:12pt Arial,Helvetica,sans-serif;color:#000;margin:20mm 0;}
}`;
  const st = document.createElement('style'); st.id = 'et-accept-css'; st.textContent = CSS; document.head.appendChild(st);

  // ---------- the record on the page: on screen under the disclaimer, and printed ----------
  function mark() {
    const box = document.querySelector('footer.disclaimer') || document.body;
    let a = box.querySelector('.et-acc'), pg = document.getElementById('et-accept-page');
    if (!a) { a = document.createElement('span'); a.className = 'et-acc'; box.appendChild(a); }
    if (!pg) { pg = document.createElement('style'); pg.id = 'et-accept-page'; document.head.appendChild(pg); }
    a.textContent = line(); pg.textContent = pageCSS();
  }

  // ---------- the gate ----------
  function gate() {
    document.documentElement.classList.add('et-noacc');
    const g = document.createElement('div');
    g.className = 'et-gate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true');
    g.setAttribute('aria-labelledby', 'et-gate-h'); g.setAttribute('aria-describedby', 'et-gate-d');
    g.innerHTML = `<div class="et-card">
  <h2 id="et-gate-h">Before you use this tool</h2>
  <p id="et-gate-d">${esc(DISC)}</p>
  <p class="et-confirm">By agreeing you confirm ${esc(CONFIRM('you'))}.</p>
  <p class="et-note">Your agreement is kept in this browser for 12 months. Its date is printed on every calculation sheet, PDF and CalcPad file the tools produce.</p>
  <div class="et-acts"><button type="button" class="et-ok">I agree</button><a class="et-back" href="index.html">Back to all tools</a></div>
</div>`;
    const others = [...document.body.children].filter(el => !el.hasAttribute('inert'));
    others.forEach(el => el.setAttribute('inert', ''));
    const over = document.body.style.overflow; document.body.style.overflow = 'hidden';
    document.body.appendChild(g);
    const ok = g.querySelector('.et-ok'), back = g.querySelector('.et-back');
    g.addEventListener('keydown', e => {   // Tab stays in the dialog
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === ok) { e.preventDefault(); back.focus(); }
      else if (!e.shiftKey && document.activeElement === back) { e.preventDefault(); ok.focus(); }
    });
    ok.addEventListener('click', () => {
      acc = { v: VER, at: Date.now() }; keep(acc);
      others.forEach(el => el.removeAttribute('inert'));
      document.body.style.overflow = over; g.remove();
      document.documentElement.classList.remove('et-noacc');
      mark();
    });
    try { ok.focus({ preventScroll: true }); } catch (e) { ok.focus(); }
  }

  // ---------- a PDF made in the page: the line at the foot of every page ----------
  function markPDF(d) {
    if (!acc || d.__etMarked) return;
    d.__etMarked = true;
    try {
      const n = d.internal.getNumberOfPages(), mm = v => v * 72 / 25.4 / d.internal.scaleFactor;
      const cur = d.internal.getCurrentPageInfo ? d.internal.getCurrentPageInfo().pageNumber : n;
      const tc = d.getTextColor ? d.getTextColor() : null, fs = d.getFontSize ? d.getFontSize() : null;
      for (let i = 1; i <= n; i++) {
        d.setPage(i);
        const W = d.internal.pageSize.getWidth(), H = d.internal.pageSize.getHeight();
        // the line at the foot of the page, under the page's own footer
        d.setFont('helvetica', 'normal'); d.setTextColor(70, 70, 70);
        let fsz = 5.5; d.setFontSize(fsz);
        while (fsz > 4.5 && d.getTextWidth(foot()) > W - mm(20)) d.setFontSize(fsz -= 0.25);
        d.text(foot(), mm(10), H - mm(1.8));
      }
      d.setPage(cur);
      if (fs) d.setFontSize(fs);
      if (tc) d.setTextColor(tc);
    } catch (e) { /* the PDF is still saved */ }
  }
  function patchPDF() {
    const ns = window.jspdf;
    if (!ns || typeof ns.jsPDF !== 'function' || ns.jsPDF.__et) return;
    const J = ns.jsPDF;
    function EJ(...a) {
      const d = new J(...a);
      for (const k of ['save', 'output']) { const f = d[k]; if (typeof f === 'function') d[k] = function (...b) { markPDF(d); return f.apply(d, b); }; }
      return d;
    }
    Object.setPrototypeOf(EJ, J); EJ.prototype = J.prototype; EJ.__et = true;
    try { ns.jsPDF = EJ; } catch (e) { /* read-only: unmarked */ }
  }

  // ---------- a calculation written into a new window to print ----------
  const popup = () => `<style>.et-pl{font:bold 7.5pt Arial,Helvetica,sans-serif;margin:6pt 0 0;color:#000}${pageCSS()}</style><p class="et-pl">${esc(line())}</p>`;
  const open0 = window.open;
  if (typeof open0 === 'function') window.open = function (...a) {
    const w = open0.apply(this, a);
    try {
      if (w && acc && w.document) {
        const doc = w.document, wr = doc.write;
        doc.write = function (...h) { return wr.apply(doc, h.map(x => typeof x === 'string' && /<\/body>/i.test(x) ? x.replace(/<\/body>/i, popup() + '</body>') : x)); };
      }
    } catch (e) { /* another origin: unmarked */ }
    return w;
  };

  patchPDF();
  addEventListener('load', patchPDF);
  document.addEventListener('click', patchPDF, true);
  if (acc) mark(); else gate();
})();

"""Put the disclaimer gate (src/disclaimer/accept.js) into every tool page, and let CalcScript start its CalcPad output with
the agreement's line. Run from anywhere: python3 src/disclaimer/apply.py. Running it again replaces the old copy.

- Each tool page (one with the shared disclaimer footer) gets accept.js in a <script> before its last </body>, between
  <!-- @@ACCEPT --> and <!-- /@@ACCEPT -->.
- In a page with CalcScript, perega() starts the check with window.ET_ACCEPT_LINE() and calcpad() starts the text with it
  (nothing when the page runs outside a browser, as in the tests)."""
import glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
JS = open(os.path.join(ROOT, 'src', 'disclaimer', 'accept.js'), encoding='utf-8').read().strip()
BLOCK = f'<!-- @@ACCEPT: src/disclaimer/accept.js, put in by src/disclaimer/apply.py -->\n<script id="et-accept">\n{JS}\n</script>\n<!-- /@@ACCEPT -->\n'
FOOT = 'class="disclaimer" role="note"'
OLD_RE = re.compile(r'<!-- @@ACCEPT[\s\S]*?<!-- /@@ACCEPT -->\n?')

# CalcScript: the agreement's line first in a .perega check and in the CalcPad text
PEREGA = ("      perega(m = {}, images = {}) {\n        let html = '';",
          "      perega(m = {}, images = {}) {\n        const acc = typeof window !== 'undefined' && typeof window.ET_ACCEPT_LINE === 'function' ? window.ET_ACCEPT_LINE() : '';\n"
          "        let html = acc ? `${esc(acc)}<br>` : '';   // the disclaimer's agreement (src/disclaimer)")
TEXT = ("      calcpad() { const L = C.lines().map(l => l.text); while (L.length && !L[0]) L.shift(); return L.join('\\n'); },",
        "      calcpad() { const L = C.lines().map(l => l.text); while (L.length && !L[0]) L.shift();\n"
        "        const acc = typeof window !== 'undefined' && typeof window.ET_ACCEPT_LINE === 'function' ? window.ET_ACCEPT_LINE().replace(/\\s*=\\s*/g, ' is ') : '';   // the disclaimer's agreement (src/disclaimer)\n"
        "        return (acc ? [acc, ''] : []).concat(L).join('\\n'); },")

done = 0
for f in sorted(glob.glob(os.path.join(ROOT, '*.html'))):
    s = open(f, encoding='utf-8').read()
    if FOOT not in s:
        continue   # the home page and the moved page's redirect
    s = OLD_RE.sub('', s)
    k = s.rfind('</body>')
    assert k > 0, f
    s = s[:k] + BLOCK + s[k:]
    if 'const CalcScript' in s and PEREGA[1] not in s:
        for old, new in (PEREGA, TEXT):
            assert s.count(old) == 1, (f, old[:40])
            s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s)
    done += 1
print(done, 'tool pages')
sys.exit(0 if done else 1)

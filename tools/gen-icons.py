"""Membuat js/icons.js dari ikon Lucide (lucide-static). Jalankan: python3 tools/gen-icons.py"""
import re, json, urllib.request, os
names = ['bot','users','globe','chevron-left','chevron-right','zap','refresh-cw','undo-2','arrow-up-down','handshake','flag',
 'trophy','rotate-ccw','dices','swords','wifi-off','chess-knight','settings','volume-2','volume-off','skip-back','skip-forward',
 'lightbulb','copy','download','puzzle','chart-column','message-circle','send','link','repeat','share-2','x','check','book-open',
 'activity','eye','gauge','keyboard','sparkles','circle-help','clipboard-paste','shopping-bag','coins','upload','image','graduation-cap','lock','star','crown','camera','languages']
icons = {}
for n in names:
    try:
        svg = urllib.request.urlopen('https://unpkg.com/lucide-static@latest/icons/%s.svg' % n).read().decode()
    except Exception as e:
        print('SKIP', n, e); continue
    icons[n] = re.sub(r'\s+', ' ', re.search(r'<svg[^>]*>(.*)</svg>', svg, re.S).group(1)).strip()
js = '''/* Ikon Lucide (https://lucide.dev, lisensi ISC) — SVG disertakan langsung agar jalan offline. Dibuat oleh tools/gen-icons.py */
(function (root) {
  'use strict';
  const PATHS = %s;
  function svg(name) {
    const p = PATHS[name]; if (!p) return '';
    return '<svg class="ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }
  function apply(scope) {
    (scope || document).querySelectorAll('i[data-icon]').forEach(i => { i.outerHTML = svg(i.dataset.icon); });
  }
  root.Icons = { svg, apply };
})(self);
''' % json.dumps(icons, indent=1)
open(os.path.join(os.path.dirname(__file__), '..', 'js', 'icons.js'), 'w').write(js)
print(len(icons), 'ikon')

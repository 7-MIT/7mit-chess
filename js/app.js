(function () {
  'use strict';
  const { Game, sqName, sqIndex, isWhite } = Chess;
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const GLYPH = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
  const glyph = p => GLYPH[p.toUpperCase()] + '︎';
  const PV = { P: 1, N: 3, B: 3, R: 5, Q: 9 };
  const BOTS = { 1: { n: 'Pemula', elo: 400 }, 2: { n: 'Mudah', elo: 800 }, 3: { n: 'Sedang', elo: 1200 }, 4: { n: 'Sulit', elo: 1600 }, 5: { n: 'Pakar', elo: 1900 }, 6: { n: 'Master', elo: 2200 } };
  const LEVEL_NAME = Object.fromEntries(Object.entries(BOTS).map(([k, v]) => [k, v.n]));
  const REASON = {
    checkmate: 'Skakmat', stalemate: 'Stalemate', insufficient: 'Material tidak cukup', fifty: 'Aturan 50 langkah',
    repetition: 'Pengulangan posisi 3x', resign: 'Menyerah', left: 'Lawan meninggalkan game',
    'draw-agreed': 'Remis disepakati', abandon: 'Lawan terputus', timeout: 'Waktu habis'
  };
  const THEMES = { green: ['#eeeed2', '#769656'], brown: ['#e8d9b8', '#a47c55'], blue: ['#dee3e6', '#7b9bb5'], purple: ['#ece8f4', '#8877b7'], gray: ['#e4e4e4', '#8f8f8f'] };
  const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- penyimpanan: pengaturan & statistik ---------- */
  function jget(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  const settings = Object.assign({ theme: 'green', coords: true, hints: true, autoq: false, anim: true, premove: true, pieces: 'classic', figurine: false, autoflip: false, light: false, lastmv: true, haptic: true, blind: false, size: 'm' }, jget('chess7_settings', {}));
  function applySettings() {
    document.body.dataset.theme = THEMES[settings.theme] ? settings.theme : 'green';
    document.body.classList.toggle('nocoords', !settings.coords);
    document.body.classList.toggle('noanim', !settings.anim);
    document.body.dataset.pieces = settings.pieces || 'classic';
    document.body.dataset.ui = settings.light ? 'light' : 'dark'; document.body.dataset.size = settings.size || 'm';
    document.body.classList.toggle('blind', !!settings.blind); document.body.classList.toggle('nolast', !settings.lastmv);
    jset('chess7_settings', settings);
  }
  const animOn = () => settings.anim && !REDUCED;
  const stats = Object.assign({ single: { w: 0, l: 0, d: 0 }, online: { w: 0, l: 0, d: 0 }, local: { n: 0 }, puzzles: [], rating: { single: 800, online: 800, puzzle: 800 }, ach: [], train: [], beat: {}, flags: {}, daily: { day: 0, streak: 0 }, rush: 0, hist: {}, coord: 0 }, jget('chess7_stats', {}));
  stats.rating = Object.assign({ single: 800, online: 800, puzzle: 800 }, stats.rating);
  function updRating(kind, oppElo, score) {
    const r = stats.rating[kind], e = 1 / (1 + Math.pow(10, (oppElo - r) / 400)), k = r < 1200 ? 32 : 24;
    const nr = Math.max(100, Math.round(r + k * (score - e)));
    stats.rating[kind] = nr; const h = (stats.hist[kind] = stats.hist[kind] || [r]); h.push(nr); if (h.length > 60) h.shift();
    return { before: r, after: nr };
  }
  function recordResult(kind, result, my, oppElo) {
    let delta = null;
    if (kind === 'local') stats.local.n++;
    else {
      const k = result === '1/2-1/2' ? 'd' : ((result === '1-0') === (my === 'w') ? 'w' : 'l');
      stats[kind][k]++;
      if (kind === 'single' && k === 'w') stats.beat[S.level] = 1;
      delta = updRating(kind, kind === 'single' ? BOTS[S.level].elo : (oppElo || 800), k === 'w' ? 1 : k === 'd' ? .5 : 0);
    }
    jset('chess7_stats', stats); checkAch();
    return delta;
  }

  /* ---------- state ---------- */
  const S = {
    mode: null, game: null, my: 'w', flip: false, level: 2, sel: -1, hints: [], thinking: false, aiToken: 0,
    over: false, endInfo: null, view: null, hintMove: null, analysis: false, evalTok: 0,
    prevLen: undefined, intro: false, net: null, puz: null, lc: null, lowSec: 0, premove: null, arrows: [], marks: new Set()
  };
  const opt = { handi: '0', level: '2', color: 'w', ocolor: 'r', tc: '300,0', stc: '0,0', ltc: '0,0' };
  const tcOf = () => opt.tc.split(',').map(Number);
  const tcLabel = r => r.tc_base ? `${r.tc_base / 60}|${r.tc_inc}` : 'tanpa jam';

  /* ---------- util ---------- */
  function show(name) {
    $$('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
    if (name === 'online') startLobby(); else stopLobby();
    if (name === 'stats') renderStats();
    if (name === 'study') renderHist();
    if (name === 'puzzle') renderPuzzleHub();
    if (name === 'learn') renderLearn();
    if (name === 'achv') renderAch();
    if (name === 'menu') updateResume();
    if (name === 'coord') coordReset();
    if (name === 'editor') editorInit();
  }
  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 2800); }
  function modal(build) { const box = $('#modal-box'); box.textContent = ''; box.className = 'modal-box'; box.style.textAlign = ''; build(box); $('#modal').classList.remove('hidden'); }
  function closeModal() { $('#modal').classList.add('hidden'); }
  const modalOpen = () => !$('#modal').classList.contains('hidden');
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(text, cls, fn) { const b = el('button', cls, text); b.onclick = fn; return b; }
  function ibtn(icon, text, cls, fn) { const b = el('button', cls); b.innerHTML = Icons.svg(icon); b.append(' ' + text); b.onclick = fn; return b; }
  function getName() {
    let n = ($('#inp-name').value || '').trim();
    if (!n) n = 'Pemain' + Math.floor(100 + Math.random() * 900);
    $('#inp-name').value = n; ChessNet.store('chess7_name', n); return n;
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { }
    try { const t = el('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } catch (e) { return false; }
  }
  function syncSoundBtns() { $$('.js-sound').forEach(b => { b.innerHTML = Icons.svg(Sound.enabled ? 'volume-2' : 'volume-off'); }); }

  /* ---------- suara ---------- */
  function playMoveSound(m, g) {
    if (settings.haptic && navigator.vibrate) try { navigator.vibrate(m && m.captured ? 28 : 12); } catch (e) { }
    if (g) {
      const st = g.status();
      if (st.over && st.reason === 'checkmate') return Sound.play('mate');
      if (g.inCheck()) return Sound.play('check');
    }
    Sound.play(m.castle ? 'castle' : m.promo ? 'promote' : m.captured ? 'capture' : 'move');
  }

  /* ---------- papan ---------- */
  const boardEl = $('#board');
  const squares = [];
  for (let i = 0; i < 64; i++) { const d = el('div', 'sq'); d.addEventListener('pointerdown', e => (e.button === 2 ? rcDown(e, d) : onDown(e, d))); boardEl.appendChild(d); squares.push(d); }
  const sqEl = idx => squares.find(s => s._idx === idx);

  function bottomColor() {
    const base = S.mode === 'local' ? (settings.autoflip && S.game ? S.game.turn : 'w') : S.my;
    return S.flip ? (base === 'w' ? 'b' : 'w') : base;
  }
  /* panah & sorotan (klik kanan / seret klik kanan) */
  let rc = null;
  const vpos = idx => (bottomColor() === 'w' ? [idx & 7, idx >> 3] : [7 - (idx & 7), 7 - (idx >> 3)]);
  function rcDown(e, d) { e.preventDefault(); rc = { idx: d._idx }; }
  boardEl.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('pointerup', e => {
    if (!rc) return;
    const from = rc.idx; rc = null;
    const t = document.elementFromPoint(e.clientX, e.clientY), tq = t && t.closest && t.closest('.sq'); if (!tq) return;
    const to = tq._idx;
    if (to === from) { S.marks.has(from) ? S.marks.delete(from) : S.marks.add(from); }
    else {
      const i = S.arrows.findIndex(a => a.from === from && a.to === to);
      if (i >= 0) S.arrows.splice(i, 1); else S.arrows.push({ from, to });
    }
    renderArrows();
  });
  function clearAnnotations() { if (S.arrows.length || S.marks.size) { S.arrows = []; S.marks.clear(); renderArrows(); } }
  function renderArrows() {
    const svg = $('#arrows'); svg.textContent = '';
    const NS = 'http://www.w3.org/2000/svg', mk = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); svg.appendChild(n); return n; };
    for (const idx of S.marks) { const [c, r] = vpos(idx); mk('rect', { x: c, y: r, width: 1, height: 1, fill: 'rgba(235,97,80,.55)' }); }
    const arrows = S.arrows.slice(); if (S.hintMove && S.hintMove.to >= 0 && S.view == null) arrows.push({ from: S.hintMove.from, to: S.hintMove.to, hint: true });
    for (const a of arrows) {
      const [x1, y1] = vpos(a.from), [x2, y2] = vpos(a.to), fx = x1 + .5, fy = y1 + .5, tx = x2 + .5, ty = y2 + .5;
      const dx = tx - fx, dy = ty - fy, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, head = .34, color = a.hint ? 'rgba(59,163,255,.85)' : 'rgba(255,170,0,.85)';
      mk('line', { x1: fx, y1: fy, x2: tx - ux * head * .9, y2: ty - uy * head * .9, stroke: color, 'stroke-width': .17, 'stroke-linecap': 'round' });
      mk('polygon', { points: `${tx},${ty} ${tx - ux * head - uy * head * .65},${ty - uy * head + ux * head * .65} ${tx - ux * head + uy * head * .65},${ty - uy * head - ux * head * .65}`, fill: color });
    }
  }
  const FIG = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' };
  const fig = san => (settings.figurine ? san.replace(/^[KQRBN]/, c => FIG[c]).replace(/=([QRBN])/, (m, c) => '=' + FIG[c]) : san);

  let vcache = null;
  function viewGame() {
    if (S.view == null) return S.game;
    const key = `${S.view}|${S.game.history.length}|${S.game.fen()}`;
    if (vcache && vcache.key === key) return vcache.game;
    const g = new Game(S.game.start);
    for (let i = 0; i < S.view; i++) g.play(S.game.history[i].move);
    vcache = { key, game: g }; return g;
  }

  /* animasi */
  function slide(from, to) {
    const a = sqEl(from), b = sqEl(to); if (!a || !b) return;
    const pc = b.querySelector('.pc'); if (!pc) return;
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    b.style.zIndex = 6;
    const an = pc.animate([{ transform: `translate(${ra.left - rb.left}px, ${ra.top - rb.top}px) scale(1.12)` }, { transform: 'translate(0,0) scale(1)' }],
      { duration: 260, easing: 'cubic-bezier(.22,.9,.3,1)' });
    an.onfinish = an.oncancel = () => { b.style.zIndex = ''; };
  }
  function animateMove(m) {
    slide(m.from, m.to);
    if (m.castle) m.castle === 'K' ? slide(m.from + 3, m.from + 1) : slide(m.from - 4, m.from - 1);
    if (m.captured) {
      const at = sqEl(m.enpassant ? m.to + (isWhite(m.piece) ? 8 : -8) : m.to);
      if (at) {
        const gh = el('span', 'pc ghost ' + (isWhite(m.captured) ? 'w' : 'b'), glyph(m.captured));
        at.appendChild(gh);
        gh.animate([{ opacity: 1, transform: 'scale(1) rotate(0)' }, { opacity: 0, transform: 'scale(.4) rotate(40deg)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' }).onfinish = () => gh.remove();
      }
    }
  }
  function confetti() {
    if (!animOn()) return;
    const box = el('div', 'confetti'); document.body.appendChild(box);
    const colors = ['#6c8cff', '#4fd1a1', '#ffd60a', '#ff6b6b', '#fff'];
    for (let i = 0; i < 70; i++) {
      const p = el('i', 'cf'); p.style.left = Math.random() * 100 + '%'; p.style.background = colors[i % colors.length];
      box.appendChild(p);
      p.animate([{ transform: 'translateY(-10vh) rotate(0)', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 200}px, 105vh) rotate(${Math.random() * 900}deg)`, opacity: .9 }],
        { duration: 1800 + Math.random() * 1600, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' });
    }
    setTimeout(() => box.remove(), 4200);
  }

  function render() {
    const g = S.game, live = S.view == null, vg = viewGame(), b = vg.board(), bottom = bottomColor(), last = vg.lastMove();
    const kingSq = vg.inCheck() ? b.indexOf(vg.turn === 'w' ? 'K' : 'k') : -1;
    const hm = live ? S.hintMove : null;
    for (let v = 0; v < 8; v++) for (let c = 0; c < 8; c++) {
      const idx = bottom === 'w' ? v * 8 + c : (7 - v) * 8 + (7 - c);
      const d = squares[v * 8 + c];
      d._idx = idx;
      d.className = 'sq ' + (((idx >> 3) + (idx & 7)) % 2 === 0 ? 'l' : 'd');
      if (last && (idx === last.from || idx === last.to)) d.classList.add('last');
      if (idx === S.sel && live) d.classList.add('sel');
      if (idx === kingSq) d.classList.add('chk');
      if (hm && (idx === hm.from || idx === hm.to)) d.classList.add('hm');
      if (live && S.premove && (idx === S.premove.from || idx === S.premove.to)) d.classList.add('pre');
      const h = live && settings.hints ? S.hints.find(m => m.to === idx) : null;
      if (h) { d.classList.add('hint'); if (b[idx] || h.enpassant) d.classList.add('cap'); }
      d.textContent = '';
      if (c === 0) d.appendChild(el('span', 'coord r', String(8 - (idx >> 3))));
      if (v === 7) d.appendChild(el('span', 'coord f', 'abcdefgh'[idx & 7]));
      if (b[idx]) d.appendChild(el('span', 'pc ' + (isWhite(b[idx]) ? 'w' : 'b'), glyph(b[idx])));
    }
    // animasi + suara untuk langkah baru
    const nHist = g.history.length, glast = g.lastMove();
    if (S.intro) {
      S.intro = false; Sound.play('start');
      if (animOn()) squares.forEach((d, i) => { const pc = d.querySelector('.pc'); if (pc) { pc.style.animation = 'drop .5s both cubic-bezier(.2,.9,.3,1.25)'; pc.style.animationDelay = (i * 9) + 'ms'; } });
    } else if (S.prevLen !== undefined && nHist === S.prevLen + 1 && glast) {
      playMoveSound(glast, g);
      if (live && animOn()) animateMove(glast);
    }
    S.prevLen = nHist;
    renderMoves(); renderPlayers(vg); renderStatus(); renderOpening(); renderRvNote();
    renderClocks();
    const n = g.history.length, cur = S.view == null ? n : S.view;
    $('#btn-undo').disabled = S.mode === 'online' || S.mode === 'puzzle' || n === 0 || S.thinking;
    $('#rv-first').disabled = $('#rv-prev').disabled = cur === 0;
    $('#rv-next').disabled = $('#rv-last').disabled = S.view == null;
    $('#btn-analysis').classList.toggle('on', S.analysis);
    renderArrows();
    saveGame();
    updateEval();
  }
  function renderMoves() {
    const box = $('#moves'), h = S.game.history, cur = S.view == null ? h.length : S.view;
    box.textContent = '';
    for (let i = 0; i < h.length; i += 2) {
      const row = el('div', 'mv');
      const a = el('span', 'pl' + (cur === i + 1 ? ' cur' : '') + rvCls(i), fig(h[i].san) + rvSym(i)); a.onclick = () => setView(i + 1, true);
      row.append(el('i', '', (i / 2 + 1) + '.'), a);
      if (h[i + 1]) { const c = el('span', 'pl' + (cur === i + 2 ? ' cur' : '') + rvCls(i + 1), fig(h[i + 1].san) + rvSym(i + 1)); c.onclick = () => setView(i + 2, true); row.appendChild(c); } else row.appendChild(el('span'));
      box.appendChild(row);
    }
    const curEl = box.querySelector('.cur');
    if (curEl) curEl.scrollIntoView({ block: 'nearest' }); else box.scrollTop = box.scrollHeight;
  }
  function renderOpening() {
    const o = $('#opening');
    const name = S.mode === 'puzzle' ? null : Openings.find(S.game.history.slice(0, S.view == null ? S.game.history.length : S.view).map(h => h.san));
    o.classList.toggle('hidden', !name); o.textContent = '';
    if (name) { o.innerHTML = Icons.svg('book-open'); o.append(' ' + name); }
  }
  function names() {
    if (S.mode === 'single') { const me = `Kamu (${stats.rating.single})`, bot = `${LEVEL_NAME[S.level]} (≈${BOTS[S.level].elo})`; return { w: S.my === 'w' ? me : bot, b: S.my === 'b' ? me : bot }; }
    if (S.mode === 'local') return S.study && S.studyNames ? S.studyNames : { w: 'Pemain Putih', b: 'Pemain Hitam' };
    if (S.mode === 'puzzle') return { w: S.my === 'w' ? 'Kamu' : 'Lawan', b: S.my === 'b' ? 'Kamu' : 'Lawan' };
    const r = S.net.room;
    const you = c => (!S.net.spectator && S.my === c ? ' (kamu)' : ''), rt = x => (x ? ` (${x})` : '');
    return { w: (r.white_name || '…') + rt(r.white_rating) + you('w'), b: (r.black_name || '…') + rt(r.black_rating) + you('b') };
  }
  function capturedBy(board) {
    const init = { P: 8, N: 2, B: 2, R: 2, Q: 1 }, cnt = { w: {}, b: {} };
    let mat = 0;
    for (const p of board) if (p && p.toUpperCase() !== 'K') {
      const c = isWhite(p) ? 'w' : 'b', u = p.toUpperCase();
      cnt[c][u] = (cnt[c][u] || 0) + 1; mat += (c === 'w' ? 1 : -1) * PV[u];
    }
    const res = { w: '', b: '', diff: mat };
    for (const c of ['w', 'b']) {
      const o = c === 'w' ? 'b' : 'w';
      for (const k of 'QRBNP') { const miss = init[k] - (cnt[o][k] || 0); for (let i = 0; i < Math.max(0, miss); i++) res[c] += glyph(o === 'w' ? k : k.toLowerCase()); }
    }
    return res;
  }
  function renderPlayers(vg) {
    const n = names(), bottom = bottomColor(), top = bottom === 'w' ? 'b' : 'w', cap = capturedBy(vg.board());
    for (const [id, col] of [['#pl-top', top], ['#pl-bottom', bottom]]) {
      const p = $(id); p.querySelector('.pname').textContent = (col === 'w' ? '♔ ' : '♚ ') + n[col];
      p.querySelector('.captured').textContent = cap[col];
      const adv = col === 'w' ? cap.diff : -cap.diff;
      p.querySelector('.adv').textContent = adv > 0 ? '+' + adv : '';
      p.classList.toggle('turn', !S.over && S.game.turn === col);
    }
  }
  function resultText(result, reason) {
    const why = REASON[reason] || '';
    let title;
    if (result === '1/2-1/2') title = 'Remis';
    else {
      const winner = result === '1-0' ? 'w' : 'b';
      if (S.mode === 'single' || (S.mode === 'online' && !S.net.spectator)) title = winner === S.my ? 'Kamu menang!' : 'Kamu kalah';
      else title = winner === 'w' ? 'Putih menang!' : 'Hitam menang!';
    }
    return { title, why };
  }
  function renderStatus() {
    const st = $('#status'), g = S.game;
    st.classList.toggle('end', S.over);
    if (S.mode === 'puzzle') {
      st.textContent = S.over ? 'Puzzle selesai!' : `${S.my === 'w' ? 'Putih' : 'Hitam'} jalan — mat dalam ${S.puz.remaining}`;
      return;
    }
    if (S.over) { const r = S.endInfo; const t = resultText(r.result, r.reason); st.textContent = t.title + (t.why ? ' — ' + t.why : ''); return; }
    if (S.view != null) { st.textContent = `Meninjau langkah ${S.view}/${g.history.length}`; return; }
    let t;
    if (S.mode === 'single') t = S.thinking ? 'Komputer berpikir…' : (g.turn === S.my ? 'Giliranmu' : 'Giliran komputer');
    else if (S.mode === 'online') t = g.turn === S.my ? 'Giliranmu' : 'Giliran lawan';
    else t = g.turn === 'w' ? 'Giliran Putih' : 'Giliran Hitam';
    if (g.inCheck()) t += ' — SKAK!';
    if (S.mode === 'online' && S.net.room.draw_offer === S.my) t += ' (remis ditawarkan)';
    st.textContent = t;
  }

  /* ---------- jam (online) ---------- */
  function clockMs(color) {
    const n = S.net, r = n.room;
    let ms = color === 'w' ? r.white_ms : r.black_ms;
    if (r.status === 'playing' && r.turn === color && r.clock_at) ms -= Date.now() + n.offset - Date.parse(r.clock_at);
    return Math.max(0, ms);
  }
  function fmt(ms) {
    if (ms < 10000) return (ms / 1000).toFixed(1);
    const s = Math.ceil(ms / 1000), m = Math.floor(s / 60);
    return m + ':' + String(s % 60).padStart(2, '0');
  }
  /* jam offline (lawan komputer & lokal) */
  const lcMs = c => { const l = S.lc; let ms = l[c]; if (!S.over && S.game.turn === c) ms -= Date.now() - l.t; return Math.max(0, ms); };
  function lcSetup(spec) {
    const [base, inc] = (spec || '0,0').split(',').map(Number);
    S.lc = base ? { inc: inc * 1000, w: base * 1000, b: base * 1000, t: Date.now() } : null; S.lowSec = 0;
  }
  function lcMoved(color) {
    const l = S.lc; if (!l) return;
    const now = Date.now(); l[color] = Math.max(0, l[color] - (now - l.t)) + l.inc; l.t = now;
  }
  function clockOn() { return S.mode === 'online' ? !!(S.net && S.net.room && S.net.room.tc_base > 0) : !!(S.lc && (S.mode === 'single' || S.mode === 'local')); }
  function renderClocks() {
    const on = clockOn(), bottom = bottomColor();
    for (const [id, col] of [['#pl-top', bottom === 'w' ? 'b' : 'w'], ['#pl-bottom', bottom]]) {
      const c = $(id + ' .clock'); c.classList.toggle('hidden', !on);
      if (!on) continue;
      const online = S.mode === 'online', ms = online ? clockMs(col) : lcMs(col), playing = online ? S.net.room.status === 'playing' : !S.over;
      c.textContent = fmt(ms); c.classList.toggle('low', ms < 10000 && playing);
      if (playing && col === S.my && S.mode !== 'local' && !(S.mode === 'online' && S.net.spectator) && S.game.turn === col && ms > 0 && ms < 10000) {
        const sec = Math.ceil(ms / 1000);
        if (sec !== S.lowSec) { S.lowSec = sec; Sound.play('low'); }
      }
    }
    if (!on) return;
    if (S.mode === 'online') { if (S.net.room.status === 'playing' && !S.net.waiting && !S.net.pending && (clockMs('w') === 0 || clockMs('b') === 0)) pollOnline(); }
    else if (!S.over && (lcMs('w') === 0 || lcMs('b') === 0)) finish({ over: true, result: lcMs('w') === 0 ? '0-1' : '1-0', reason: 'timeout' });
  }
  setInterval(() => { if (S.mode === 'online' ? (S.net && !S.net.waiting) : !!S.lc) renderClocks(); }, 100);

  /* ---------- analisis: bar evaluasi & petunjuk ---------- */
  function updateEval() {
    const bar = $('#evalbar'), on = S.analysis && (S.mode === 'single' || S.mode === 'local');
    bar.classList.toggle('hidden', !on);
    if (!on || S.thinking) return;
    const tok = ++S.evalTok, vg = viewGame();
    const apply = (p, label) => {
      p = Math.min(.98, Math.max(.02, p));
      bar.classList.toggle('flip', bottomColor() === 'b');
      bar.querySelector('.evfill').style.height = (p * 100) + '%';
      bar.querySelector('.evnum').textContent = label;
    };
    const st = vg.status();
    if (st.over) return apply(st.result === '1-0' ? 1 : st.result === '0-1' ? 0 : .5, st.result === '1/2-1/2' ? '½' : st.result);
    Engine.analyse(vg, 3, 350).then(a => {
      if (tok !== S.evalTok) return;
      if (a.mate != null) apply(a.mate > 0 ? 1 : 0, 'M' + Math.abs(a.mate));
      else apply(1 / (1 + Math.exp(-a.score / 280)), (a.score > 0 ? '+' : '') + (a.score / 100).toFixed(1));
    });
  }
  function doHint() {
    if (!canMove()) return;
    if (S.mode === 'puzzle') {
      S.puz.hinted = true;
      const ms = ChessAI.matingMoves(S.game.pos, S.puz.remaining);
      if (ms[0]) S.hintMove = { from: ms[0].from, to: -1 };
      return render();
    }
    toast('Mencari langkah terbaik…');
    const g = S.game;
    Engine.analyse(g, 4, 800).then(a => {
      if (S.game !== g || !a.move || !canMove()) return;
      S.hintMove = { from: a.move.from, to: a.move.to }; render();
    });
  }

  /* ---------- tinjau langkah ---------- */
  function setView(k, sound) {
    const n = S.game.history.length;
    if (k == null || k >= n) k = null; else if (k < 0) k = 0;
    if (k === S.view) return;
    S.view = k; S.sel = -1; S.hints = []; S.hintMove = null; vcache = null;
    render();
    if (sound) { const h = S.game.history[(k == null ? n : k) - 1]; if (h) playMoveSound(h.move); }
  }

  /* ---------- input: klik & seret ---------- */
  function canMove() {
    if (S.over || S.thinking || S.view != null) return false;
    if (S.mode === 'single') return S.game.turn === S.my;
    if (S.mode === 'puzzle') return !S.puz.locked && S.game.turn === S.my;
    if (S.mode === 'online') return !S.net.spectator && S.net.room.status === 'playing' && S.game.turn === S.my && !S.net.pending;
    return true;
  }
  function canPremove() {
    if (S.over || S.view != null || !settings.premove) return false;
    if (S.mode === 'single') return S.thinking;
    if (S.mode === 'online') return !S.net.spectator && S.net.room.status === 'playing' && (S.game.turn !== S.my || S.net.pending);
    return false;
  }
  function premoveMoves(idx) {
    const f = S.game.fen().split(' '); f[1] = S.my; f[3] = '-';
    return new Chess.Position(f.join(' ')).legal().filter(m => m.from === idx);
  }
  function onSquarePre(idx) {
    const p = S.game.board()[idx], h = S.hints.filter(m => m.to === idx);
    if (S.sel >= 0 && h.length) return attempt(h);
    if (p && (isWhite(p) ? 'w' : 'b') === S.my) { S.sel = idx; S.hints = premoveMoves(idx); S.premove = null; }
    else { S.sel = -1; S.hints = []; S.premove = null; }
    render();
  }
  function runPremove() {
    const pm = S.premove; if (!pm || !canMove()) return;
    S.premove = null;
    const m = S.game.findMove(pm.from, pm.to, pm.promo);
    if (m) doMove(m); else render();
  }
  let drag = null;
  function onDown(e, d) {
    if (e.button > 0) return;
    if (S.arrows.length || S.marks.size) { S.arrows = []; S.marks.clear(); renderArrows(); }
    const idx = d._idx, p = S.game.board()[idx];
    const color = p ? (isWhite(p) ? 'w' : 'b') : null;
    const own = (canMove() && p && color === S.game.turn && (S.mode === 'local' || S.game.turn === S.my)) || (canPremove() && color === S.my);
    onSquare(idx);
    if (own) drag = { idx, x: e.clientX, y: e.clientY, active: false, ghost: null };
  }
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      const sq = sqEl(drag.idx), pc = sq && sq.querySelector('.pc'); if (!pc) { drag = null; return; }
      const gh = pc.cloneNode(true); gh.className = 'dragghost ' + pc.className;
      gh.style.fontSize = (sq.getBoundingClientRect().width * .8) + 'px';
      document.body.appendChild(gh); pc.style.opacity = .25; drag.active = true; drag.ghost = gh;
    }
    drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
  });
  function endDrag(e, cancel) {
    if (!drag) return;
    const dr = drag; drag = null;
    if (!dr.active) return;
    dr.ghost.remove();
    const t = cancel ? null : document.elementFromPoint(e.clientX, e.clientY), tq = t && t.closest && t.closest('.sq');
    const ms = tq ? S.hints.filter(m => m.to === tq._idx) : [];
    if (ms.length && tq._idx !== dr.idx) attempt(ms); else render();
  }
  document.addEventListener('pointerup', e => endDrag(e, false));
  document.addEventListener('pointercancel', e => endDrag(e, true));

  function onSquare(idx) {
    if (!canMove()) { if (canPremove()) onSquarePre(idx); return; }
    S.premove = null;
    const g = S.game, p = g.board()[idx];
    const h = S.hints.filter(m => m.to === idx);
    if (S.sel >= 0 && h.length) return attempt(h);
    if (p && (isWhite(p) ? 'w' : 'b') === g.turn && (S.mode === 'local' || g.turn === S.my)) { S.sel = idx; S.hints = g.movesFrom(idx); }
    else { S.sel = -1; S.hints = []; }
    render();
  }
  function attempt(ms) {
    if (!canMove() && canPremove()) { S.premove = { from: ms[0].from, to: ms[0].to, promo: ms[0].promo ? 'Q' : null }; S.sel = -1; S.hints = []; return render(); }
    if (ms[0].promo) {
      if (settings.autoq) return doMove(ms.find(m => m.promo.toUpperCase() === 'Q'));
      const white = isWhite(ms[0].piece);
      modal(box => {
        box.append(el('h2', '', 'Promosi bidak'));
        const row = el('div', 'promo');
        for (const k of 'QRBN') row.appendChild(btn(glyph(white ? k : k.toLowerCase()), '', () => { closeModal(); doMove(ms.find(m => m.promo.toUpperCase() === k)); }));
        box.appendChild(row);
      });
    } else doMove(ms[0]);
  }
  function doMove(m) {
    S.sel = -1; S.hints = []; S.hintMove = null;
    const g = S.game;
    if (S.mode === 'puzzle') return puzzleMove(m);
    const mover = g.turn, san = g.play(m), st = g.status();
    if (S.mode !== 'online') lcMoved(mover);
    if (S.mode === 'online') {
      const n = S.net; n.pending = true;
      render();
      ChessNet.move(n.id, g.fen(), san, sqName(m.from), sqName(m.to), st.over ? st.result : null, st.over ? st.reason : null)
        .then(room => { n.pending = false; if (room.now) n.offset = room.now - Date.now(); applyRoom(room); })
        .catch(e => { n.pending = false; toast('Gagal kirim langkah: ' + e.message); g.undo(); render(); pollOnline(); });
      return;
    }
    if (st.over) return finish(st);
    render();
    if (S.mode === 'single' && g.turn !== S.my) aiMove();
  }
  function finish(st) {
    S.over = true; S.endInfo = st;
    if (S.mode === 'single' && S.train) { if (st.result !== '1/2-1/2' && (st.result === '1-0') === (S.my === 'w') && !S.train.custom && !stats.train.includes(S.train.id)) { stats.train.push(S.train.id); jset('chess7_stats', stats); checkAch(); } }
    else if (S.mode === 'single' && S.handi) { if (st.result !== '1/2-1/2' && (st.result === '1-0') === (S.my === 'w')) { stats.flags['handi_' + S.handi] = 1; jset('chess7_stats', stats); checkAch(); } }
    else if (S.mode === 'single') st.delta = recordResult('single', st.result, S.my); else if (S.mode === 'local' && !S.study) recordResult('local', st.result);
    render(); endModal(st);
  }
  function endModal(st) {
    saveHistory(st);
    const t = resultText(st.result, st.reason);
    const spec = S.mode === 'online' && S.net && S.net.spectator;
    const iWon = (S.mode === 'local' || spec) ? st.result !== '1/2-1/2' : (st.result === '1-0') === (S.my === 'w');
    if (st.reason !== 'checkmate') Sound.play(st.result === '1/2-1/2' ? 'draw' : iWon ? 'win' : 'lose');
    if (st.result !== '1/2-1/2' && iWon && !spec) setTimeout(confetti, 250);
    modal(box => {
      let why = t.why || 'Permainan selesai';
      if (st.delta) why += ` · Rating ${st.delta.after} (${st.delta.after >= st.delta.before ? '+' : ''}${st.delta.after - st.delta.before})`;
      box.append(el('h2', '', t.title), el('p', '', why));
      const b = el('div', 'btns');
      if (S.mode === 'online') { if (!spec) b.appendChild(ibtn('repeat', 'Rematch', 'primary', offerRematch)); }
      else b.appendChild(btn('Main lagi', 'primary', () => { closeModal(); newGame(); }));
      b.appendChild(ibtn('activity', 'Tinjau game', 'secondary', openReview));
      b.appendChild(btn('Lihat papan', 'secondary', closeModal));
      b.appendChild(btn('Menu utama', 'secondary', () => { closeModal(); leaveGame(true); }));
      box.appendChild(b);
    });
  }

  /* ---------- AI ---------- */
  function aiMove() {
    S.thinking = true; const tok = ++S.aiToken, t0 = Date.now(); render();
    Engine.best(S.game, S.level).then(m => {
      if (tok !== S.aiToken || S.mode !== 'single') return;
      setTimeout(() => {
        if (tok !== S.aiToken || S.mode !== 'single' || S.over) return;
        S.thinking = false;
        if (!m) return;
        const mover = S.game.turn;
        S.game.play(m); lcMoved(mover);
        const st = S.game.status();
        if (st.over) finish(st); else { render(); if (S.premove) setTimeout(runPremove, 0); }
      }, Math.max(0, 380 - (Date.now() - t0)));
    });
  }

  /* ---------- puzzle ---------- */
  const puzzles = () => self.PUZZLES || [];
  function nextPuzzleIdx(from) {
    const list = puzzles(), n = list.length;
    for (let i = 1; i <= n; i++) { const k = (from + i + n) % n; if (!stats.puzzles.includes(list[k].id)) return k; }
    return (from + 1) % n;
  }
  function startPuzzle(idx, o) {
    o = o || {};
    const list = puzzles(); if (!list.length) return toast('Puzzle belum tersedia');
    const p = list[idx];
    if (!o.rush) S.rush = null;
    S.mode = 'puzzle'; S.aiToken++; S.thinking = false;
    S.game = new Game(p.fen); S.my = p.side; S.puz = { idx, p, remaining: p.n, locked: false, daily: !!o.daily, rated: !o.rush && !stats.puzzles.includes(p.id), failed: false, hinted: false };
    S.prevLen = undefined; S.intro = true;
    setupGameUI(); $('#game-title').textContent = `Puzzle ${p.id} · mat dalam ${p.n}`;
    if (S.rush) { $('#btn-skip').classList.add('hidden'); $('#btn-hint').classList.add('hidden'); rushTitle(); }
    show('game'); render();
  }
  function puzzleMove(m) {
    const pz = S.puz, pos = S.game.pos;
    if (!ChessAI.matesWith(pos, m, pz.remaining)) {
      Sound.play('illegal');
      if (S.rush) { S.rush.strikes++; toast('Salah! ✘ ' + S.rush.strikes + '/3'); rushTitle(); if (S.rush.strikes >= 3) return rushEnd(); return startPuzzle(rushPick(), { rush: true }); }
      if (S.puz.rated && !S.puz.failed) { S.puz.failed = true; updRating('puzzle', S.puz.p.n === 1 ? 900 : 1300, 0); jset('chess7_stats', stats); }
      toast('Bukan langkah terbaik — coba lagi');
      boardEl.classList.remove('shake'); void boardEl.offsetWidth; boardEl.classList.add('shake');
      return render();
    }
    S.game.play(m);
    const st = S.game.status();
    if (st.over) return puzzleSolved(st);
    pz.remaining--; pz.locked = true; render();
    const tok = ++S.aiToken;
    setTimeout(() => {
      if (S.mode !== 'puzzle' || tok !== S.aiToken) return;
      const r = ChessAI.bestMove(S.game, 2); S.game.play(r); pz.locked = false; render();
    }, 550);
  }
  function puzzleSolved(st) {
    S.over = true; S.endInfo = st;
    const id = S.puz.p.id, pz = S.puz; let delta = null;
    if (S.rush) { S.rush.score++; rushTitle(); Sound.play('correct'); render(); setTimeout(() => { if (S.rush && S.mode === 'puzzle') startPuzzle(rushPick(), { rush: true }); }, 700); return; }
    if (pz.rated && !pz.failed && !pz.hinted) delta = updRating('puzzle', pz.p.n === 1 ? 900 : 1300, 1);
    if (!stats.puzzles.includes(id)) stats.puzzles.push(id);
    let dnote = '';
    if (pz.daily) { const day = Math.floor(Date.now() / 864e5); if (stats.daily.day !== day) { stats.daily.streak = stats.daily.day === day - 1 ? stats.daily.streak + 1 : 1; stats.daily.day = day; } dnote = ` Streak harian: ${stats.daily.streak} hari.`; }
    jset('chess7_stats', stats); checkAch();
    render();
    setTimeout(() => {
      Sound.play('correct'); confetti();
      modal(box => {
        box.append(el('h2', '', 'Puzzle selesai!'), el('p', '', `Terpecahkan ${stats.puzzles.length} dari ${puzzles().length} puzzle.` + (delta ? ` Rating puzzle ${delta.after} (${delta.after >= delta.before ? '+' : ''}${delta.after - delta.before}).` : '') + dnote));
        const b = el('div', 'btns');
        b.append(btn('Puzzle berikutnya', 'primary', () => { closeModal(); startPuzzle(nextPuzzleIdx(S.puz.idx)); }),
          btn('Lihat papan', 'secondary', closeModal), btn('Menu utama', 'secondary', () => { closeModal(); leaveGame(true); }));
        box.appendChild(b);
      });
    }, 900);
  }

  /* ---------- mulai / selesai game ---------- */
  function setupGameUI() {
    if (!S._studyEntering) { S.study = false; S.studyNames = null; }
    const m = S.mode, on = m === 'online';
    const vis = (id, v) => $(id).classList.toggle('hidden', !v);
    vis('#btn-undo', m === 'single' || m === 'local'); vis('#btn-new', m !== 'online'); vis('#btn-hint', m === 'single' || m === 'puzzle');
    vis('#btn-analysis', m === 'single' || m === 'local'); vis('#btn-draw', on || m === 'single' || m === 'local'); vis('#btn-resign', on || m === 'single' || m === 'local'); vis('#btn-takeback', on);
    const spec = on && S.net.spectator;
    if (spec) ['#btn-draw', '#btn-resign', '#btn-takeback'].forEach(i => $(i).classList.add('hidden'));
    $('#chat').classList.toggle('ro', !!spec); $('#tb-offer').classList.add('hidden'); S.premove = null;
    if (m !== 'single' && m !== 'local') S.lc = null;
    vis('#btn-review', m !== 'puzzle'); vis('#btn-skip', m === 'puzzle'); vis('#btn-export', m !== 'puzzle'); vis('#chat', on);
    $('#btn-claim').classList.add('hidden'); $('#draw-offer').classList.add('hidden'); $('#game-conn').classList.add('hidden');
    $('#game-title').textContent = m === 'single' ? 'Lawan Komputer' : m === 'local' ? '2 Pemain (Lokal)' : m === 'online' ? ((S.net.spectator ? 'Menonton · ' : '') + (S.net.room.name || 'Online')) : 'Puzzle';
    S.arrows = []; S.marks.clear(); $('#game-title').classList.remove('rush');
    S.sel = -1; S.hints = []; S.over = false; S.endInfo = null; S.flip = false; S.view = null; S.hintMove = null; vcache = null;
    if (m === 'online') initChat();
  }
  function newGame() {
    S.aiToken++; S.thinking = false;
    S.prevLen = undefined; S.intro = true; jset('chess7_save', null);
    if (S.mode === 'single') { S.my = opt.color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : opt.color; }
    S.handi = S.mode === 'single' && !S.customFen && opt.handi !== '0' ? opt.handi : null;
    S.game = new Game(S.customFen || handiFen(S.handi, S.my) || undefined);
    lcSetup(S.mode === 'single' ? opt.stc : S.mode === 'local' ? opt.ltc : null);
    setupGameUI(); if (S.train) $('#game-title').textContent = 'Latihan: ' + S.train.name; else if (S.handi) $('#game-title').textContent = 'Handikap · Lawan Komputer';
    show('game'); render();
    if (S.train) toast(S.train.goal);
    if (S.mode === 'single' && S.my !== S.game.turn) aiMove();
  }
  function startMode(mode) { S.mode = mode; S.level = +opt.level; S.customFen = null; S.train = null; newGame(); }

  function leaveGame(force) {
    const n = S.net;
    const go = () => {
      S.aiToken++; S.thinking = false;
      if (S.mode === 'online' && n) { stopNet(); if (n.room.status !== 'finished') ChessNet.leave(n.id).catch(() => { }); ChessNet.store('chess7_room', null); S.net = null; }
      S.mode = null; S.puz = null; S.rush = null; show('menu');
    };
    if (S.mode === 'online' && n && n.room.status === 'playing' && !force) {
      modal(box => {
        box.append(el('h2', '', 'Keluar dari game?'), el('p', '', 'Keluar saat bermain dihitung menyerah.'));
        const b = el('div', 'btns');
        b.append(btn('Ya, keluar', 'danger', () => { closeModal(); go(); }), btn('Lanjut main', 'secondary', closeModal));
        box.appendChild(b);
      });
    } else go();
  }

  /* ---------- ekspor PGN / FEN ---------- */
  function buildPGN(res) {
    const g = S.game, n = names(), clean = s => s.replace(/ \(kamu\)$/, '');
    const result = res || (S.over && S.endInfo ? S.endInfo.result : '*');
    const d = new Date(), date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
    const tags = [['Event', 'Catur 7MIT'], ['Site', '7MIT'], ['Date', date], ['White', clean(n.w)], ['Black', clean(n.b)], ['Result', result]];
    if (g.start !== Chess.START_FEN) { tags.push(['SetUp', '1'], ['FEN', g.start]); }
    let moves = '';
    g.history.forEach((h, i) => { moves += (i % 2 === 0 ? (i / 2 + 1) + '. ' : '') + h.san + ' '; });
    return tags.map(([k, v]) => `[${k} "${v}"]`).join('\n') + '\n\n' + moves + result;
  }
  function openExport() {
    const pgn = buildPGN(), fen = S.game.fen();
    modal(box => {
      box.append(el('h2', '', 'Ekspor game'));
      const ta = el('textarea'); ta.readOnly = true; ta.value = pgn; box.appendChild(ta);
      const b = el('div', 'btns two');
      b.append(ibtn('copy', 'Salin PGN', 'secondary', async () => toast(await copyText(pgn) ? 'PGN disalin' : 'Gagal menyalin')),
        ibtn('copy', 'Salin FEN', 'secondary', async () => toast(await copyText(fen) ? 'FEN disalin' : 'Gagal menyalin')),
        ibtn('download', 'Unduh .pgn', 'secondary', () => {
          const a = el('a'); a.href = URL.createObjectURL(new Blob([pgn], { type: 'application/x-chess-pgn' })); a.download = 'catur7mit.pgn'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        }),
        btn('Tutup', 'secondary', closeModal));
      box.appendChild(b);
    });
  }

  /* ---------- pengaturan & statistik ---------- */
  function openSettings() {
    modal(box => {
      box.style.textAlign = 'left'; box.style.maxHeight = '88vh'; box.style.overflow = 'auto';
      box.append(el('h2', '', 'Pengaturan'));
      const row = (label, get, set) => {
        const r = el('div', 'setrow'); r.appendChild(el('span', '', label));
        const sw = el('button', 'switch' + (get() ? ' on' : '')); sw.setAttribute('role', 'switch');
        sw.onclick = () => { set(!get()); sw.classList.toggle('on', get()); };
        r.appendChild(sw); box.appendChild(r);
      };
      row('Suara', () => Sound.enabled, v => { Sound.enabled = v; syncSoundBtns(); Sound.play('move'); });
      const vr = el('div', 'setrow'); vr.appendChild(el('span', '', 'Volume'));
      const rg = el('input', 'range'); rg.type = 'range'; rg.min = 0; rg.max = 100; rg.value = Math.round(Sound.volume * 100);
      rg.style.cssText = 'margin:0;padding:0;border:0;background:none;width:130px';
      rg.oninput = () => { Sound.volume = rg.value / 100; }; rg.onchange = () => Sound.play('capture');
      vr.appendChild(rg); box.appendChild(vr);
      row('Animasi', () => settings.anim, v => { settings.anim = v; applySettings(); });
      row('Tampilkan langkah legal', () => settings.hints, v => { settings.hints = v; applySettings(); if (S.game) render(); });
      row('Koordinat papan', () => settings.coords, v => { settings.coords = v; applySettings(); });
      row('Promosi otomatis ke Ratu', () => settings.autoq, v => { settings.autoq = v; applySettings(); });
      row('Premove (langkah di muka)', () => settings.premove, v => { settings.premove = v; S.premove = null; applySettings(); });
      row('Papan berputar otomatis (lokal)', () => settings.autoflip, v => { settings.autoflip = v; applySettings(); if (S.game) render(); });
      row('Notasi figurin (♘f3)', () => settings.figurine, v => { settings.figurine = v; applySettings(); if (S.game) render(); });
      row('Mode terang (tampilan)', () => settings.light, v => { settings.light = v; applySettings(); });
      row('Sorot langkah terakhir', () => settings.lastmv, v => { settings.lastmv = v; applySettings(); });
      row('Getar saat melangkah (HP)', () => settings.haptic, v => { settings.haptic = v; applySettings(); if (v && navigator.vibrate) navigator.vibrate(20); });
      row('Mode buta (sembunyikan bidak)', () => settings.blind, v => { settings.blind = v; applySettings(); });
      const sz = el('div', 'setrow'); sz.appendChild(el('span', '', 'Ukuran papan'));
      const szs = el('div', 'seg');
      for (const [k, l] of [['s', 'Kecil'], ['m', 'Sedang'], ['l', 'Besar']]) { const b = el('button', settings.size === k ? 'on' : '', l); b.onclick = () => { settings.size = k; applySettings(); $$('.setrow .seg button').forEach(x => x.classList.toggle('on', x === b)); }; szs.appendChild(b); }
      sz.appendChild(szs); box.appendChild(sz);
      box.appendChild(el('div', 'setrow')).append(el('span', '', 'Tema papan'));
      const th = el('div', 'themes');
      for (const [k, [l, d]] of Object.entries(THEMES)) {
        const b = el('button', settings.theme === k ? 'on' : ''); b.setAttribute('aria-label', k);
        for (const c of [l, d, d, l]) { const i = el('i'); i.style.background = c; b.appendChild(i); }
        b.onclick = () => { settings.theme = k; applySettings(); $$('.themes button').forEach(x => x.classList.toggle('on', x === b)); };
        th.appendChild(b);
      }
      box.appendChild(th);
      box.appendChild(el('div', 'setrow')).append(el('span', '', 'Gaya bidak'));
      const ps = el('div', 'pieceset');
      for (const [k, label] of [['classic', 'Klasik'], ['flat', 'Datar'], ['contrast', 'Kontras'], ['neon', 'Neon'], ['wood', 'Kayu']]) {
        const b = el('button', settings.pieces === k ? 'on' : ''); b.dataset.pieces = k;
        const pv = el('span', 'pv'); pv.innerHTML = `<span class="pc w" style="font-size:1.6rem;position:static">♞\uFE0E</span><span class="pc b" style="font-size:1.6rem;position:static">♞\uFE0E</span>`;
        pv.style.display = 'inline-flex'; b.append(pv, el('small', '', label));
        b.onclick = () => { settings.pieces = k; applySettings(); $$('.pieceset button').forEach(x => x.classList.toggle('on', x === b)); };
        ps.appendChild(b);
      }
      // pratinjau memakai atribut body saat dipilih; tiap tombol menampilkan gaya melalui data-pieces
      ps.querySelectorAll('button').forEach(b => { b.querySelectorAll('.pc').forEach(pc => { pc.dataset.demo = b.dataset.pieces; }); });
      box.appendChild(ps);
      const act = el('div', 'btns two'); act.style.marginTop = '14px';
      act.append(ibtn('keyboard', 'Pintasan', 'secondary', openShortcuts), btn('Selesai', 'primary', closeModal));
      box.appendChild(act);
    });
  }
  function openShortcuts() {
    modal(box => {
      box.append(el('h2', '', 'Pintasan keyboard'));
      const g = el('div', 'kbd');
      for (const [k, d] of [['← →', 'Tinjau langkah'], ['Home / End', 'Ke awal / akhir game'], ['F', 'Putar papan'], ['M', 'Suara on/off'], ['U', 'Undo (lawan komputer / lokal)'], ['H', 'Petunjuk langkah'], ['A', 'Bar evaluasi (analisis)'], ['Esc', 'Batalkan pilihan / tutup dialog'], ['?', 'Tampilkan bantuan ini'], ['Klik kanan', 'Sorot petak / seret untuk panah']]) {
        const kb = el('kbd', '', k); g.append(kb, el('span', '', d));
      }
      box.appendChild(g); box.appendChild(btn('Tutup', 'primary', closeModal));
    });
  }
  const SOUND_DEMO = null;
  function renderStats() {
    const body = $('#stats-body'); body.textContent = '';
    const card = (title, c, kind) => {
      const d = el('div', 'card'); d.appendChild(el('h3', '', title));
      const tot = c.w + c.l + c.d;
      const grid = el('div', 'statgrid');
      for (const [k, l, v] of [['w', 'Menang', c.w], ['d', 'Remis', c.d], ['l', 'Kalah', c.l]]) { const s = el('div', 'stat ' + k); s.append(el('b', '', String(v)), el('span', '', l)); grid.appendChild(s); }
      d.appendChild(grid);
      const bar = el('div', 'bar2'); if (tot) { const w = el('i', 'w'), dr = el('i', 'd'); w.style.width = c.w / tot * 100 + '%'; dr.style.width = c.d / tot * 100 + '%'; bar.append(w, dr); } d.appendChild(bar);
      d.appendChild(el('small', '', tot ? `${tot} game · menang ${Math.round(c.w / tot * 100)}%` : 'Belum ada game')).style.color = 'var(--mut)';
      return d;
    };
    body.appendChild(card('Lawan Komputer', stats.single));
    body.appendChild(card('Online', stats.online));
    const rh = el('div', 'card'); rh.appendChild(el('h3', '', 'Riwayat rating')); let anyH = false;
    for (const [k, l] of [['single', 'vs Komputer'], ['online', 'Online'], ['puzzle', 'Puzzle']]) {
      const a = stats.hist[k]; if (!a || a.length < 2) continue; anyH = true;
      rh.appendChild(el('small', '', `${l}: ${a[a.length - 1]} (tertinggi ${Math.max(...a)})`)); rh.appendChild(spark(a));
    }
    if (!anyH) rh.appendChild(el('small', '', 'Main game berating untuk melihat grafik.'));
    body.appendChild(rh);
    const p = el('div', 'card'); p.appendChild(el('h3', '', 'Lainnya'));
    const g = el('div', 'statgrid'); g.style.gridTemplateColumns = '1fr 1fr';
    const a = el('div', 'stat'); a.append(el('b', '', `${stats.puzzles.length}/${puzzles().length}`), el('span', '', 'Puzzle selesai'));
    const b = el('div', 'stat'); b.append(el('b', '', String(stats.local.n)), el('span', '', 'Game lokal selesai'));
    g.append(a, b); p.appendChild(g);
    p.appendChild(btn('Reset statistik', 'secondary danger', () => {
      modal(box => { box.append(el('h2', '', 'Reset statistik?'), el('p', '', 'Semua rekor dan progres puzzle dihapus dari perangkat ini.')); const x = el('div', 'btns'); x.append(btn('Ya, reset', 'danger', () => { Object.assign(stats, { single: { w: 0, l: 0, d: 0 }, online: { w: 0, l: 0, d: 0 }, local: { n: 0 }, puzzles: [] }); jset('chess7_stats', stats); closeModal(); renderStats(); }), btn('Batal', 'secondary', closeModal)); box.appendChild(x); });
    })).style.marginTop = '12px';
    body.appendChild(p);
    body.querySelectorAll('.card').forEach(c => { c.style.maxWidth = '520px'; });
  }

  /* ---------- ONLINE ---------- */
  let lobbyT = null;
  function startLobby() { stopLobby(); refreshLobby(); lobbyT = setInterval(refreshLobby, 3000); }
  function stopLobby() { clearInterval(lobbyT); lobbyT = null; }
  async function refreshLobby() {
    const box = $('#room-list'), pill = $('#net-status');
    try {
      refreshLive();
      const rooms = await ChessNet.list();
      pill.textContent = 'server.7mit · online'; pill.className = 'pill ok';
      box.textContent = '';
      if (!rooms.length) { box.appendChild(el('div', 'empty', 'Belum ada server terbuka. Buat server baru atau cari lawan otomatis!')); return; }
      for (const r of rooms) {
        const row = el('div', 'room'), g = el('div', 'grow');
        const host = (r.white_name || r.black_name || '?') + ` (${r.white_rating || r.black_rating || '?'})`;
        g.append(el('b', '', r.name), el('small', '', `${host} · bermain ${r.white_name ? 'Putih' : 'Hitam'} · ${tcLabel(r)} · kode ${r.code}`));
        row.append(g, ibtn('swords', 'Gabung', 'secondary', () => joinRoom(r.id, null)));
        box.appendChild(row);
      }
    } catch (e) {
      pill.textContent = 'server tidak terjangkau'; pill.className = 'pill warn';
      box.textContent = ''; box.appendChild(el('div', 'empty', 'Tidak bisa terhubung ke server.7mit. Periksa koneksi internet.'));
    }
  }
  async function refreshLive() {
    const box = $('#live-list'); if (!box) return;
    try {
      const rooms = await ChessNet.listLive(); box.textContent = '';
      if (!rooms.length) { box.appendChild(el('div', 'empty', 'Tidak ada game publik yang sedang berlangsung.')); return; }
      for (const r of rooms) {
        const row = el('div', 'room'), g = el('div', 'grow');
        g.append(el('b', '', `${r.white_name} vs ${r.black_name}`), el('small', '', `${r.name} · ${tcLabel(r)} · ${(r.moves || []).length} langkah`));
        row.append(g, ibtn('eye', 'Tonton', 'secondary', () => watchRoom(r.id))); box.appendChild(row);
      }
    } catch (e) { }
  }
  async function watchRoom(id) {
    const res = await guarded(() => ChessNet.watch(id));
    if (!res) return toast('Game tidak tersedia');
    beginOnline({ room: res.room, now: res.now, color: 'w' }, false, true);
  }
  function waitScreen(title, sub, code) {
    $('#wait-title').textContent = title; $('#wait-sub').textContent = sub; $('#wait-code').textContent = code || '';
    $('#wait-code').classList.toggle('hidden', !code); $('#btn-copy-link').classList.toggle('hidden', !code); show('wait');
  }
  function beginOnline(res, waiting, spectator) {
    S.mode = 'online'; S.my = res.color || 'w';
    S.net = { offset: res.now ? res.now - Date.now() : 0, id: res.room.id, room: res.room, pending: false, busy: false, fails: 0, timer: null, offlineSince: 0, endShown: false, waiting, rm: null, switching: false, spectator: !!spectator };
    if (!spectator) ChessNet.store('chess7_room', res.room.id);
    S.game = new Game(); S.over = false;
    if (res.room.status === 'playing' || res.room.status === 'finished') enterOnlineGame();
    else {
      waitScreen(res.room.mode === 'auto' ? 'Mencari lawan…' : 'Menunggu lawan…',
        res.room.mode === 'auto' ? 'Kamu akan dipasangkan otomatis dengan pemain lain.' : `Server "${res.room.name}" · ${tcLabel(res.room)} · kamu bermain ${S.my === 'w' ? 'Putih' : 'Hitam'}. Bagikan kode ini:`,
        res.room.mode === 'auto' ? '' : res.room.code);
    }
    startNet();
  }
  function enterOnlineGame() {
    S.net.waiting = false; S.prevLen = undefined; S.intro = true; setupGameUI(); show('game'); applyRoom(S.net.room, true);
  }
  function startNet() { stopNet(); S.net.timer = setInterval(pollOnline, 1000); pollOnline(); }
  function stopNet() { if (S.net && S.net.timer) { clearInterval(S.net.timer); S.net.timer = null; } }
  async function pollOnline() {
    const n = S.net; if (!n || n.busy || n.pending) return;
    n.busy = true;
    try {
      const r = await (n.spectator ? ChessNet.watch(n.id) : ChessNet.sync(n.id));
      n.fails = 0; $('#game-conn').classList.add('hidden');
      if (!S.net || S.net !== n) return;
      if (!r) { toast('Room sudah tidak ada'); ChessNet.store('chess7_room', null); stopNet(); S.net = null; S.mode = null; show('online'); return; }
      if (n.pending) return;
      n.oppOnline = r.opp_online; if (r.now) n.offset = r.now - Date.now();
      if (n.waiting && r.room.status !== 'waiting') { n.room = r.room; enterOnlineGame(); }
      else if (!n.waiting) applyRoom(r.room);
      if (!n.spectator) updateConn();
    } catch (e) {
      n.fails++; if (n.fails >= 3) { const c = $('#game-conn'); c.textContent = 'koneksi terputus…'; c.className = 'pill warn'; }
    } finally { n.busy = false; }
  }
  function updateConn() {
    const n = S.net; if (!n || n.waiting || n.room.status !== 'playing') { $('#btn-claim').classList.add('hidden'); return; }
    const c = $('#game-conn');
    if (n.oppOnline === false) {
      if (!n.offlineSince) n.offlineSince = Date.now();
      c.textContent = 'lawan terputus'; c.className = 'pill warn';
      $('#btn-claim').classList.toggle('hidden', Date.now() - n.offlineSince < 45000);
    } else { n.offlineSince = 0; c.textContent = 'lawan online'; c.className = 'pill ok'; $('#btn-claim').classList.add('hidden'); }
  }
  function applyRoom(room, force) {
    const n = S.net; if (!n || !room) return;
    n.room = room;
    const mv = room.moves || [];
    const sig = [room.fen, room.status, room.result, room.draw_offer, room.white_name, room.black_name, mv.length, room.chat_n, room.rematch_by, room.rematch_id, room.takeback_by].join('|');
    const same = !force && sig === n.sig; n.sig = sig;
    const changed = force || mv.length !== S.game.history.length || S.game.fen() !== room.fen;
    if (changed) {
      const g = new Game();
      for (const x of mv) {
        const pm = /=([QRBN])/.exec(x.san);
        const m = g.findMove(sqIndex(x.from), sqIndex(x.to), pm && pm[1]);
        if (!m) break; g.play(m);
      }
      S.game = g; S.sel = -1; S.hints = []; vcache = null;
      if (S.view != null && S.view > mv.length) S.view = null;
    }
    updateChat(room);
    $('#draw-offer').classList.toggle('hidden', n.spectator || !(room.status === 'playing' && room.draw_offer && room.draw_offer !== S.my));
    $('#tb-offer').classList.toggle('hidden', n.spectator || !(room.status === 'playing' && room.takeback_by && room.takeback_by !== S.my));
    $('#btn-takeback').disabled = room.status !== 'playing' || mv.length === 0 || !!room.takeback_by;
    if (n.tb && !room.takeback_by) { toast(mv.length < n.tbLen ? 'Takeback diterima' : 'Takeback ditolak'); n.tb = false; }
    $('#btn-draw').disabled = room.status !== 'playing';
    $('#btn-resign').disabled = room.status !== 'playing';
    if (room.status === 'finished') {
      S.over = true; S.endInfo = { result: room.result, reason: room.reason };
      if (!same) render();
      if (!n.endShown) { n.endShown = true; ChessNet.store('chess7_room', null); if (!n.spectator) S.endInfo.delta = recordResult('online', room.result, S.my, S.my === 'w' ? room.black_rating : room.white_rating); endModal(S.endInfo); }
      $('#btn-claim').classList.add('hidden'); $('#game-conn').classList.add('hidden');
      if (!n.spectator) handleRematch(room);
    } else { S.over = false; if (!same) render(); if (S.premove) setTimeout(runPremove, 0); }
  }

  /* rematch */
  async function offerRematch() {
    const n = S.net; if (!n) return;
    const r = await guarded(() => ChessNet.rematch(n.id, 'offer')); if (!r) return;
    n.rm = 'offered'; applyRoom(r);
    modal(box => {
      box.append(el('h2', '', 'Menunggu lawan…'), el('p', '', 'Permintaan rematch terkirim. Warna akan ditukar.'));
      box.appendChild(btn('Batalkan', 'secondary', () => { closeModal(); n.rm = null; guarded(() => ChessNet.rematch(n.id, 'decline')); }));
    });
  }
  function handleRematch(room) {
    const n = S.net;
    if (room.rematch_id) { if (!n.switching) { n.switching = true; goRematch(room.rematch_id); } return; }
    if (room.rematch_by && room.rematch_by !== S.my) {
      if (n.rm !== 'prompted') {
        n.rm = 'prompted'; Sound.play('notify');
        modal(box => {
          box.append(el('h2', '', 'Ajakan rematch'), el('p', '', 'Lawan mengajak main lagi dengan warna bertukar.'));
          const b = el('div', 'btns');
          b.append(btn('Terima', 'primary', () => guarded(async () => applyRoom(await ChessNet.rematch(n.id, 'accept')))),
            btn('Tolak', 'secondary', () => { closeModal(); n.rm = null; guarded(() => ChessNet.rematch(n.id, 'decline')); }));
          box.appendChild(b);
        });
      }
    } else if (!room.rematch_by && n.rm) {
      if (n.rm === 'offered') toast('Lawan menolak rematch');
      closeModal(); n.rm = null;
    }
  }
  async function goRematch(id) {
    try {
      const res = await ChessNet.sync(id); if (!res) return;
      stopNet(); closeModal(); beginOnline(res, false); toast('Rematch dimulai — warna bertukar');
    } catch (e) { if (S.net) S.net.switching = false; }
  }

  /* chat */
  const CHIPS = ['Semoga beruntung', 'Permainan bagus', 'Terima kasih', 'Langkah bagus!', 'Ayo cepat'];
  function initChat() {
    const chips = $('#chat-chips'); chips.textContent = '';
    CHIPS.forEach(t => chips.appendChild(btn(t, 'secondary', () => sendChat(t))));
    $('#chat-log').textContent = ''; $('#chat-log').appendChild(el('div', 'none', 'Belum ada pesan'));
  }
  function updateChat(room) {
    const n = S.net, chat = room.chat || [];
    if (n.chatSeen === room.chat_n) return;
    if (n.chatSeen !== undefined && !n.spectator && chat.some(m => m.i > n.chatSeen && m.c !== S.my)) Sound.play('notify');
    n.chatSeen = room.chat_n;
    const log = $('#chat-log'); log.textContent = '';
    if (!chat.length) log.appendChild(el('div', 'none', 'Belum ada pesan'));
    for (const m of chat) {
      const mine = m.c === S.my && !n.spectator, row = el('div', 'm' + (mine ? ' me' : '')), who = m.c === 'w' ? room.white_name : room.black_name;
      row.append(el('b', '', (mine ? 'Kamu' : who || 'Lawan') + ': '), document.createTextNode(m.t)); log.appendChild(row);
    }
    log.scrollTop = log.scrollHeight;
  }
  async function sendChat(text) {
    text = (text || '').trim(); if (!text || !S.net) return;
    const r = await guarded(() => ChessNet.chat(S.net.id, text)); if (r) applyRoom(r);
  }

  async function guarded(fn) { try { return await fn(); } catch (e) { toast(e.message || 'Terjadi kesalahan'); } }
  async function joinRoom(id, code) {
    const name = getName();
    const res = await guarded(() => ChessNet.join(name, id, code, stats.rating.online));
    if (res) beginOnline(res, false);
  }
  async function resume() {
    const id = ChessNet.store('chess7_room'); if (!id) return;
    try {
      const r = await ChessNet.sync(id);
      if (!r || r.room.status === 'finished') { ChessNet.store('chess7_room', null); return; }
      beginOnline(r, r.room.status === 'waiting'); toast('Melanjutkan game online');
    } catch (e) { }
  }

  /* ---------- event ---------- */
  document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) show(g.dataset.go); });
  function seg(id, key) {
    $(id).addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.v === 'custom') return askCustom(id, key, b);
      $$(id + ' button').forEach(x => x.classList.toggle('on', x === b)); opt[key] = b.dataset.v;
    });
  }
  seg('#seg-level', 'level'); seg('#seg-tc', 'tc'); seg('#seg-color', 'color'); seg('#seg-ocolor', 'ocolor');
  seg('#seg-stc', 'stc'); seg('#seg-ltc', 'ltc'); seg('#seg-handi', 'handi');
  $('#btn-start-local').onclick = () => startMode('local');
  $('#btn-puzzle').onclick = () => show('puzzle');
  $('#btn-start-single').onclick = () => startMode('single');
  $('#btn-leave').onclick = () => leaveGame();
  $('#btn-flip').onclick = () => { S.flip = !S.flip; render(); };
  $('#btn-new').onclick = () => {
    if (S.mode === 'puzzle') return startPuzzle(S.puz.idx);
    if (S.game.history.length && !S.over) modal(box => { box.append(el('h2', '', 'Mulai game baru?')); const b = el('div', 'btns'); b.append(btn('Ya', 'primary', () => { closeModal(); newGame(); }), btn('Batal', 'secondary', closeModal)); box.appendChild(b); });
    else newGame();
  };
  $('#btn-skip').onclick = () => startPuzzle(nextPuzzleIdx(S.puz.idx));
  $('#btn-hint').onclick = doHint;
  $('#btn-analysis').onclick = () => { S.analysis = !S.analysis; render(); };
  $('#btn-export').onclick = openExport;

  /* ---------- hub puzzle, rush, harian ---------- */
  const dayNo = () => Math.floor(Date.now() / 864e5);
  function renderPuzzleHub() {
    const list = puzzles(), head = $('#pz-head'), done = stats.daily.day === dayNo();
    head.textContent = '';
    const st = el('div', 'pzstat');
    for (const [v, l] of [[stats.rating.puzzle, 'Rating puzzle'], [`${stats.puzzles.length}/${list.length}`, 'Selesai'], [stats.rush, 'Rekor Rush']]) { const d = el('div'); d.append(el('b', '', String(v)), el('small', '', l)); st.appendChild(d); }
    head.appendChild(st);
    const b = el('div', 'btns');
    b.append(ibtn('puzzle', 'Lanjutkan puzzle berikutnya', 'primary', () => startPuzzle(nextPuzzleIdx(-1))),
      ibtn('sparkles', done ? `Puzzle Harian ✓ (streak ${stats.daily.streak})` : `Puzzle Harian (streak ${stats.daily.streak})`, 'secondary', () => startPuzzle(dayNo() % list.length, { daily: true })),
      ibtn('zap', 'Puzzle Rush · 3 menit, 3 nyawa', 'secondary', startRush));
    head.appendChild(b);
    const grid = $('#pz-grid'); grid.textContent = '';
    list.forEach((p, i) => { const c = el('button', (stats.puzzles.includes(p.id) ? 'ok ' : '') + (p.n === 2 ? 'm2' : ''), String(p.id)); c.title = `Mat dalam ${p.n}`; c.onclick = () => startPuzzle(i); grid.appendChild(c); });
  }
  function rushPick() {
    const r = S.rush, list = puzzles(), want = r.score < 6 ? 1 : (Math.random() < .5 ? 1 : 2);
    let pool = list.map((p, i) => i).filter(i => list[i].n === want && !r.used.has(i));
    if (!pool.length) pool = list.map((p, i) => i).filter(i => !r.used.has(i));
    if (!pool.length) { r.used.clear(); pool = list.map((p, i) => i); }
    const i = pool[Math.floor(Math.random() * pool.length)]; r.used.add(i); return i;
  }
  function startRush() {
    if (!puzzles().length) return toast('Puzzle belum tersedia');
    S.rushDone = false; S.rush = { end: Date.now() + 180000, strikes: 0, score: 0, used: new Set() };
    startPuzzle(rushPick(), { rush: true });
  }
  function rushTitle() {
    const r = S.rush; if (!r || S.mode !== 'puzzle') return;
    const left = Math.max(0, Math.ceil((r.end - Date.now()) / 1000)), t = $('#game-title');
    t.textContent = `Rush ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} · ✔ ${r.score} · ✘ ${r.strikes}/3`;
    t.classList.add('rush');
  }
  setInterval(() => { const r = S.rush; if (!r || S.mode !== 'puzzle' || S.rushDone) return; rushTitle(); if (Date.now() >= r.end) rushEnd(); }, 500);
  function rushEnd() {
    const r = S.rush; if (!r || S.rushDone) return; S.rushDone = true; S.over = true; $('#game-title').classList.remove('rush');
    const best = r.score > stats.rush; if (best) stats.rush = r.score; jset('chess7_stats', stats); checkAch();
    Sound.play(r.score >= 5 ? 'win' : 'draw'); if (best && r.score) confetti();
    modal(box => {
      box.append(el('h2', '', `Rush selesai: ${r.score} puzzle`), el('p', '', best && r.score ? 'Rekor baru!' : `Rekor kamu: ${stats.rush}`));
      const b = el('div', 'btns');
      b.append(btn('Main lagi', 'primary', () => { closeModal(); S.rushDone = false; startRush(); }), btn('Menu puzzle', 'secondary', () => { closeModal(); S.rushDone = false; S.rush = null; leaveGame(true); show('puzzle'); }));
      box.appendChild(b);
    });
  }

  /* ---------- belajar ---------- */
  const LESSONS = [
    { t: 'Dasar: papan & bidak', fen: Chess.START_FEN, arrows: [['e2', 'e4']], x: 'Papan 8×8, putih jalan lebih dulu. Raja jalan 1 petak ke segala arah; Ratu bergerak lurus & diagonal sejauh mungkin; Benteng lurus; Gajah diagonal; Kuda berbentuk "L" dan boleh melompati bidak; Pion maju 1 petak (2 petak dari posisi awal) dan menangkap secara diagonal. Tujuan: skakmat raja lawan.' },
    { t: 'Prinsip pembukaan', fen: Chess.START_FEN, arrows: [['e2', 'e4'], ['g1', 'f3'], ['f1', 'c4']], x: 'Tiga kebiasaan baik: 1) kuasai tengah dengan pion (e4/d4), 2) kembangkan kuda & gajah sebelum ratu, 3) rokade cepat agar raja aman. Hindari menggerakkan bidak yang sama berkali-kali dan jangan keluarkan ratu terlalu dini.' },
    { t: 'Rokade', fen: 'r3k2r/pppq1ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 1', arrows: [['e1', 'g1']], x: 'Rokade memindahkan raja 2 petak ke arah benteng, lalu benteng melompat ke sisi seberang raja. Syarat: raja & benteng belum pernah bergerak, tidak ada bidak di antara mereka, raja tidak sedang skak dan tidak melewati/berakhir di petak yang diserang. Coba rokade putih (klik raja → g1) di papan ini.' },
    { t: 'En passant', fen: 'rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3', arrows: [['e5', 'f6']], x: 'Jika pion lawan maju 2 petak dan mendarat tepat di samping pionmu, kamu boleh menangkapnya seolah-olah ia hanya maju 1 petak — tetapi hanya pada langkah berikutnya. Di sini hitam baru memainkan f7-f5; putih dapat menangkap dengan exf6.' },
    { t: 'Promosi pion', fen: '8/4P1k1/8/8/8/8/6K1/8 w - - 0 1', arrows: [['e7', 'e8']], x: 'Pion yang mencapai baris terakhir harus berubah menjadi Ratu, Benteng, Gajah, atau Kuda. Hampir selalu Ratu terbaik, tetapi kadang kuda (underpromotion) menghindari stalemate atau memberi skak.' },
    { t: 'Garpu kuda (fork)', fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', arrows: [['b5', 'c7']], x: 'Kuda menyerang dua bidak sekaligus. Nc7+ menyerang raja di e8 dan benteng di a8; raja harus lari, lalu kuda mengambil benteng. Selalu cari petak tempat kudamu menyerang dua target berharga.' },
    { t: 'Tusukan (pin)', fen: '3qk3/8/5n2/6B1/8/8/8/4K3 w - - 0 1', arrows: [['g5', 'd8']], x: 'Gajah g5 "menusuk" kuda f6 ke ratu d8: kalau kuda pergi, ratu hilang. Bidak yang tertusuk sulit bergerak; tekan terus bidak yang tertusuk itu.' },
    { t: 'Skakmat lorong belakang', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', arrows: [['a1', 'a8']], x: 'Raja terkurung oleh pionnya sendiri di baris terakhir, sehingga satu benteng/ratu di baris itu sudah skakmat. Ra8# mengakhiri game. Beri raja "jendela" (h3/h6) agar tidak jadi korban.' },
    { t: 'Nilai bidak & tips taktik', fen: Chess.START_FEN, arrows: [], x: 'Pion = 1, Kuda = 3, Gajah = 3, Benteng = 5, Ratu = 9. Sebelum melangkah, tanya: (1) apa ancaman lawan? (2) bidak apa yang tidak terlindungi? (3) adakah skak, tangkapan, atau ancaman yang bisa kupakai? Kebiasaan ini mencegah sebagian besar blunder.' }
  ];
  const TRAIN = [
    { id: 'kq', name: 'Skakmat Ratu + Raja', fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', side: 'w', level: 2, goal: 'Skakmat raja hitam dengan Ratu + Raja. Hati-hati stalemate!' },
    { id: 'kr', name: 'Skakmat Benteng + Raja', fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', side: 'w', level: 2, goal: 'Dorong raja hitam ke tepi papan dengan benteng & rajamu, lalu skakmat.' },
    { id: 'krr', name: 'Skakmat Dua Benteng (tangga)', fen: '8/8/8/8/4k3/8/8/R3K2R w KQ - 0 1', side: 'w', level: 3, goal: 'Gunakan dua benteng bergantian untuk mendorong raja ke tepi (mat tangga).' },
    { id: 'kbb', name: 'Skakmat Dua Gajah', fen: '8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1', side: 'w', level: 2, goal: 'Dua gajah + raja bisa memaksa skakmat. Pojok mana pun cocok, gunakan raja untuk membantu.' },
    { id: 'luc', name: 'Posisi Lucena (jembatan)', fen: '1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1', side: 'w', level: 4, goal: 'Menangkan! Petunjuk: Rd1+ lalu bangun "jembatan" dengan Rd4 agar rajamu bisa keluar dari perlindungan pion.' }
  ];
  function renderLearn() {
    const L = $('#lesson-list'); L.textContent = '';
    LESSONS.forEach((ls, i) => {
      const row = el('div', 'room'), g = el('div', 'grow'); g.append(el('b', '', `${i + 1}. ${ls.t}`)); row.appendChild(g);
      row.appendChild(btn('Buka', 'mini', () => openLesson(i))); L.appendChild(row);
    });
    const T = $('#train-list'); T.textContent = '';
    TRAIN.forEach(t => {
      const row = el('div', 'room'), g = el('div', 'grow'); g.append(el('b', '', (stats.train.includes(t.id) ? '✓ ' : '') + t.name), el('small', '', `Lawan ${BOTS[t.level].n}`));
      row.append(g, btn('Latih', 'mini', () => startTraining(t))); T.appendChild(row);
    });
  }
  function openLesson(i) {
    const ls = LESSONS[i];
    modal(box => {
      box.classList.add('lesson'); box.append(el('h2', '', ls.t), el('p', '', ls.x));
      const b = el('div', 'btns');
      b.append(btn('Coba di papan', 'primary', () => { closeModal(); startStudy(new Game(ls.fen), {}, ls.arrows.map(([a, c]) => ({ from: sqIndex(a), to: sqIndex(c) })), 'Pelajaran: ' + ls.t); S.view = null; render(); }),
        i + 1 < LESSONS.length ? btn('Pelajaran berikutnya', 'secondary', () => openLesson(i + 1)) : btn('Tutup', 'secondary', closeModal));
      box.appendChild(b);
    });
    $('#modal-box').classList.add('lesson');
  }
  function startTraining(t) {
    S.mode = 'single'; S.level = t.level; S.customFen = t.fen; S.train = t; opt.color = t.side; opt.stc = '0,0'; newGame();
  }

  /* ---------- pencapaian ---------- */
  const ACH = [
    { id: 'w1', n: 'Kemenangan pertama', d: 'Menang melawan komputer', ok: () => stats.single.w >= 1 },
    { id: 'w10', n: 'Pemburu bot', d: '10 kemenangan vs komputer', ok: () => stats.single.w >= 10 },
    { id: 'beat4', n: 'Penakluk Sulit', d: 'Kalahkan bot Sulit', ok: () => !!stats.beat[4] },
    { id: 'beat6', n: 'Penakluk Master', d: 'Kalahkan bot Master', ok: () => !!stats.beat[6] },
    { id: 'on1', n: 'Debut online', d: 'Menang pertama secara online', ok: () => stats.online.w >= 1 },
    { id: 'on10', n: 'Jagoan online', d: '10 kemenangan online', ok: () => stats.online.w >= 10 },
    { id: 'loc5', n: 'Teman bermain', d: 'Main 5 game lokal', ok: () => stats.local.n >= 5 },
    { id: 'r1000', n: 'Rating 1000', d: 'Capai rating 1000 (komputer/online)', ok: () => Math.max(stats.rating.single, stats.rating.online) >= 1000 },
    { id: 'r1200', n: 'Rating 1200', d: 'Capai rating 1200 (komputer/online)', ok: () => Math.max(stats.rating.single, stats.rating.online) >= 1200 },
    { id: 'p10', n: 'Pemecah puzzle', d: 'Selesaikan 10 puzzle', ok: () => stats.puzzles.length >= 10 },
    { id: 'p50', n: 'Ahli taktik', d: 'Selesaikan 50 puzzle', ok: () => stats.puzzles.length >= 50 },
    { id: 'pall', n: 'Tuntas!', d: 'Selesaikan semua puzzle', ok: () => puzzles().length > 0 && stats.puzzles.length >= puzzles().length },
    { id: 'pr1000', n: 'Rating puzzle 1000', d: 'Capai rating puzzle 1000', ok: () => stats.rating.puzzle >= 1000 },
    { id: 'rush10', n: 'Rush 10', d: 'Skor 10 di Puzzle Rush', ok: () => stats.rush >= 10 },
    { id: 'dly3', n: 'Rajin harian', d: 'Streak puzzle harian 3 hari', ok: () => stats.daily.streak >= 3 },
    { id: 'train1', n: 'Murid endgame', d: 'Selesaikan 1 latihan endgame', ok: () => stats.train.length >= 1 },
    { id: 'train5', n: 'Master endgame', d: 'Selesaikan semua latihan endgame', ok: () => stats.train.length >= TRAIN.length },
    { id: 'rev', n: 'Analis', d: 'Tinjau sebuah game', ok: () => !!stats.flags.reviewed },
    { id: 'coord20', n: 'Mata elang', d: 'Skor 20 di latihan koordinat', ok: () => stats.coord >= 20 },
    { id: 'edi', n: 'Penyusun posisi', d: 'Pakai editor posisi', ok: () => !!stats.flags.editor },
    { id: 'op5', n: 'Ahli pembukaan', d: 'Pelajari 5 pembukaan', ok: () => Object.keys(stats.flags.opens || {}).length >= 5 },
    { id: 'hq', n: 'Underdog', d: 'Menang dengan handikap Ratu', ok: () => !!stats.flags.handi_q },
    { id: 'imp', n: 'Kolektor', d: 'Impor PGN/FEN', ok: () => !!stats.flags.imported }
  ];
  function checkAch() {
    let any = false;
    for (const a of ACH) if (!stats.ach.includes(a.id) && a.ok()) { stats.ach.push(a.id); any = true; setTimeout(() => { toast('🏆 Pencapaian: ' + a.n); Sound.play('notify'); }, 600); }
    if (any) jset('chess7_stats', stats);
  }
  function renderAch() {
    $('#ach-sum').textContent = `${stats.ach.length} dari ${ACH.length} terbuka`;
    const L = $('#ach-list'); L.textContent = '';
    ACH.forEach(a => {
      const on = stats.ach.includes(a.id), row = el('div', 'room achv' + (on ? '' : ' lock')), g = el('div', 'grow');
      row.innerHTML = Icons.svg(on ? 'trophy' : 'check'); g.append(el('b', '', a.n), el('small', '', a.d)); row.appendChild(g); L.appendChild(row);
    });
  }
  $('#btn-review').onclick = openReview;

  /* ---------- PGN / FEN impor ---------- */
  const normSan = t => t.replace(/[+#!?]+/g, '').replace(/=/g, '').replace(/0/g, 'O');
  function parsePGN(text) {
    const tags = {};
    text.replace(/\[(\w+)\s+"([^"]*)"\]/g, (m, k, v) => { tags[k] = v; return ''; });
    let body = text.replace(/\[[^\]]*\]/g, ' ').replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' '), prev;
    do { prev = body; body = body.replace(/\([^()]*\)/g, ' '); } while (body !== prev);
    body = body.replace(/\$\d+/g, ' ').replace(/\d+\.(\.\.)?/g, ' ');
    const toks = body.split(/\s+/).filter(t => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t));
    const startFen = tags.FEN && (tags.SetUp === '1' || !tags.SetUp) ? tags.FEN : undefined;
    const g = new Game(startFen);
    for (let i = 0; i < toks.length; i++) {
      const want = normSan(toks[i]);
      const m = g.legalMoves().find(x => normSan(g.san(x)) === want);
      if (!m) return { error: `Langkah tidak valid: "${toks[i]}" (langkah ke-${i + 1})` };
      g.play(m);
    }
    return { game: g, tags };
  }
  function loadText(text) {
    text = text.trim();
    if (!/\[\w+\s+"/.test(text) && /^([pnbrqkPNBRQK1-8]+\/){7}[pnbrqkPNBRQK1-8]+\s+[wb]\b/.test(text)) {
      let g; try { g = new Game(text); } catch (e) { return { error: 'FEN tidak valid' }; }
      const b = g.board();
      if (b.filter(p => p === 'K').length !== 1 || b.filter(p => p === 'k').length !== 1) return { error: 'FEN harus punya satu raja putih dan satu raja hitam' };
      return { game: g, tags: {} };
    }
    const r = parsePGN(text);
    if (!r.error && !r.game.history.length && !Object.keys(r.tags).length) return { error: 'Format tidak dikenali (tempel PGN atau FEN)' };
    return r;
  }
  function startStudy(g, tags, arrows, title) {
    S.aiToken++; S.thinking = false; S.mode = 'local'; S._studyEntering = true;
    S.game = g; S.prevLen = undefined; S.intro = true; lcSetup(null);
    setupGameUI(); S._studyEntering = false;
    S.study = true; S.analysis = true; S.my = 'w';
    S.studyNames = { w: tags.White || 'Putih', b: tags.Black || 'Hitam' };
    ['#btn-new', '#btn-draw', '#btn-resign'].forEach(i => $(i).classList.add('hidden'));
    $('#game-title').textContent = title || 'Analisis';
    S.arrows = arrows || [];
    show('game');
    if (g.history.length) S.view = 0;
    render();
  }
  function importText(text) {
    if (!text.trim()) return toast('Tempel PGN atau FEN dulu');
    let r; try { r = loadText(text); } catch (e) { r = { error: 'Format tidak valid' }; }
    if (r.error) return toast(r.error);
    stats.flags.imported = true; jset('chess7_stats', stats); checkAch();
    startStudy(r.game, r.tags);
  }
  $('#btn-import').onclick = () => importText($('#inp-pgn').value);
  $('#btn-board').onclick = () => startStudy(new Game(), {});
  $('#btn-file').onclick = () => $('#inp-file').click();
  $('#inp-file').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $('#inp-pgn').value = r.result; importText(String(r.result)); }; r.readAsText(f); e.target.value = ''; };

  /* ---------- arsip game ---------- */
  function saveHistory(st) {
    const g = S.game;
    if (!g || g._saved || g.history.length < 2 || S.study || S.mode === 'puzzle') return;
    g._saved = true;
    const n = names(), clean = s => s.replace(/ \(.*\)$/, '');
    const arr = jget('chess7_hist', []);
    arr.unshift({ id: Date.now(), mode: S.mode, w: clean(n.w), b: clean(n.b), result: st.result, reason: st.reason, moves: g.history.length, pgn: buildPGN(st.result) });
    jset('chess7_hist', arr.slice(0, 50));
  }
  function renderHist() {
    const box = $('#hist-list'), arr = jget('chess7_hist', []); box.textContent = '';
    if (!arr.length) { box.appendChild(el('div', 'empty', 'Belum ada game tersimpan. Game yang selesai otomatis masuk ke sini.')); return; }
    const MODE = { single: 'vs Komputer', local: 'Lokal', online: 'Online' };
    arr.forEach((h, i) => {
      const row = el('div', 'room'), gr = el('div', 'grow');
      gr.append(el('b', '', `${h.w} vs ${h.b}`), el('small', '', `${h.result} · ${REASON[h.reason] || ''} · ${h.moves} langkah · ${MODE[h.mode] || ''} · ${new Date(h.id).toLocaleDateString('id-ID')}`));
      const open = btn('Buka', 'mini', () => importText(h.pgn));
      const del = el('button', 'mini'); del.innerHTML = Icons.svg('x'); del.setAttribute('aria-label', 'Hapus');
      del.onclick = () => { const a = jget('chess7_hist', []); a.splice(i, 1); jset('chess7_hist', a); renderHist(); };
      row.append(gr, open, del); box.appendChild(row);
    });
  }
  $('#btn-hist-clear').onclick = () => { if (jget('chess7_hist', []).length && confirm('Hapus semua game tersimpan?')) { jset('chess7_hist', []); renderHist(); } };

  /* ---------- review game ---------- */
  const CLS = { best: ['Terbaik', '', '#7fb84a'], good: ['Bagus', '', '#9bc27a'], inacc: ['Kurang akurat', '?!', '#e0b030'], mistake: ['Kesalahan', '?', '#e6912c'], blunder: ['Blunder', '??', '#ef5350'] };
  const winPct = cp => { cp = Math.max(-1000, Math.min(1000, cp)); return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1); };
  const rvOf = () => { const g = S.game, r = g && g._rv; return r && r.len === g.history.length && r.fen === g.fen() ? r : null; };
  const rvCls = i => { const r = rvOf(); return r && (r.cls[i] === 'inacc' || r.cls[i] === 'mistake' || r.cls[i] === 'blunder' || r.cls[i] === 'best') ? ' rv-' + r.cls[i] : ''; };
  const rvSym = i => { const r = rvOf(); return r ? CLS[r.cls[i]][1] : ''; };
  function renderRvNote() {
    const o = $('#rvnote'), r = rvOf(), n = S.game.history.length, cur = S.view == null ? n : S.view;
    if (!r || cur < 1) { o.classList.add('hidden'); return; }
    const i = cur - 1, c = r.cls[i]; let t = `${fig(S.game.history[i].san)}: ${CLS[c][0]}`;
    if ((c === 'inacc' || c === 'mistake' || c === 'blunder') && r.best[i]) t += ` · terbaik: ${fig(r.best[i])}`;
    o.classList.remove('hidden'); o.textContent = t; o.style.color = CLS[c][2];
  }
  function openReview() {
    const g = S.game;
    if (!g || g.history.length < 2) return toast('Belum cukup langkah untuk ditinjau');
    if (rvOf()) return showReview();
    const tmp = new Game(g.start), fens = [tmp.fen()], turns = [tmp.turn];
    for (const h of g.history) { tmp.play(tmp.findMove(h.move.from, h.move.to, h.move.promo && h.move.promo)); fens.push(tmp.fen()); turns.push(tmp.turn); }
    let bar;
    modal(box => {
      box.append(el('h2', '', 'Menganalisis game…'), el('p', '', 'Komputer memeriksa setiap langkah.'));
      const w = el('div', 'rvbar'); bar = el('i'); w.appendChild(bar); box.appendChild(w);
      box.appendChild(btn('Batal', 'secondary', () => { g._rvCancel = true; closeModal(); }));
    });
    g._rvCancel = false;
    Engine.review(fens, 3, 220, d => { if (d && d.total && bar) bar.style.width = (100 * d.progress / d.total) + '%'; }).then(res => {
      if (g._rvCancel) return;
      const R = res.results, cls = [], loss = [], best = [], sc = R.map(r => r.score);
      const acc = { w: [], b: [] }, cnt = { w: {}, b: {} };
      g.history.forEach((h, i) => {
        const col = turns[i], wb = winPct(R[i].score), wa = winPct(R[i + 1].score);
        const l = Math.max(0, col === 'w' ? wb - wa : wa - wb);
        const isBest = R[i].san === h.san;
        const c = isBest || l <= 1 ? 'best' : l <= 4 ? 'good' : l <= 9 ? 'inacc' : l <= 20 ? 'mistake' : 'blunder';
        cls.push(c); loss.push(l); best.push(R[i].san);
        acc[col].push(Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * l) - 3.1669)));
        cnt[col][c] = (cnt[col][c] || 0) + 1;
      });
      const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
      stats.flags.reviewed = true; jset('chess7_stats', stats); checkAch();
      g._rv = { len: g.history.length, fen: g.fen(), cls, loss, best, sc, turns, acc: { w: avg(acc.w), b: avg(acc.b) }, cnt };
      showReview();
      render();
    });
  }
  function showReview() {
    const r = rvOf(), g = S.game, n = names();
    modal(box => {
      box.style.textAlign = 'left'; box.style.maxHeight = '90vh'; box.style.overflow = 'auto';
      box.append(el('h2', '', 'Tinjauan game'));
      const clean = s => s.replace(/ \(.*\)$/, '');
      const acc = el('div', 'rvacc');
      for (const c of ['w', 'b']) { const d = el('div'); d.append(el('small', '', (c === 'w' ? '♔ ' : '♚ ') + clean(n[c])), el('b', '', r.acc[c].toFixed(1) + '%'), el('small', '', 'akurasi')); acc.appendChild(d); }
      box.appendChild(acc);
      // grafik evaluasi
      const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 300 80'); svg.setAttribute('preserveAspectRatio', 'none'); svg.classList.add('rvgraph');
      const N = r.sc.length - 1, X = i => (N ? i / N * 300 : 0), Y = v => 80 - winPct(v) / 100 * 80;
      let d = `M0,80 L0,${Y(r.sc[0])}`; r.sc.forEach((v, i) => { d += ` L${X(i)},${Y(v)}`; }); d += ` L300,80 Z`;
      const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; };
      mk('rect', { x: 0, y: 0, width: 300, height: 80, fill: '#3a3d4a' }); mk('path', { d, fill: '#f2f2f2' }); mk('line', { x1: 0, y1: 40, x2: 300, y2: 40, stroke: '#888', 'stroke-width': .6, 'stroke-dasharray': '3 3' });
      r.cls.forEach((c, i) => { if (c === 'blunder' || c === 'mistake') mk('circle', { cx: X(i + 1), cy: Y(r.sc[i + 1]), r: 2.6, fill: CLS[c][2] }); });
      svg.onclick = e => { const bb = svg.getBoundingClientRect(); const k = Math.round((e.clientX - bb.left) / bb.width * N); closeModal(); setView(k, true); };
      box.appendChild(svg);
      const grid = el('div', 'rvgrid'); grid.append(el('span', 'h', ''), el('span', 'h n', '♔'), el('span', 'h n', '♚'));
      for (const c of ['best', 'good', 'inacc', 'mistake', 'blunder']) {
        const l = el('span', '', CLS[c][0] + (CLS[c][1] ? ' ' + CLS[c][1] : '')); l.style.color = CLS[c][2];
        grid.append(l, el('span', 'n', String(r.cnt.w[c] || 0)), el('span', 'n', String(r.cnt.b[c] || 0)));
      }
      box.appendChild(grid);
      const bad = r.cls.map((c, i) => [c, i]).filter(([c]) => c === 'mistake' || c === 'blunder');
      if (bad.length) {
        box.appendChild(el('small', '', 'Kesalahan utama (klik untuk melihat):'));
        const list = el('div', 'rvlist');
        bad.slice(0, 12).forEach(([c, i]) => {
          const b = el('button', 'secondary', `${Math.floor(i / 2) + 1}${i % 2 ? '...' : '.'} ${fig(g.history[i].san)}${CLS[c][1]} · terbaik: ${fig(r.best[i] || '-')}`);
          b.style.color = CLS[c][2]; b.onclick = () => { closeModal(); setView(i + 1, true); }; list.appendChild(b);
        });
        box.appendChild(list);
      } else box.appendChild(el('p', '', 'Tidak ada kesalahan besar. Permainan bersih!'));
      box.appendChild(el('small', '', 'Analisis cepat oleh engine di perangkatmu (kedalaman terbatas), jadi anggap sebagai perkiraan.'));
      const a = el('div', 'btns'); a.style.marginTop = '12px'; a.appendChild(btn('Lihat di papan', 'primary', () => { closeModal(); setView(0, false); })); box.appendChild(a);
    });
  }

  $('#btn-undo').onclick = () => {
    if (S.thinking || !S.game.history.length) return;
    S.view = null; vcache = null;
    S.game.undo();
    if (S.mode === 'single' && S.game.turn !== S.my && S.game.history.length) S.game.undo();
    if (S.lc) S.lc.t = Date.now();
    S.over = false; S.sel = -1; S.hints = []; S.hintMove = null;
    render();
    if (S.mode === 'single' && S.game.turn !== S.my) aiMove();
  };
  $('#rv-first').onclick = () => setView(0, true);
  $('#rv-prev').onclick = () => setView((S.view == null ? S.game.history.length : S.view) - 1, true);
  $('#rv-next').onclick = () => { if (S.view != null) setView(S.view + 1, true); };
  $('#rv-last').onclick = () => setView(null, true);
  $('#btn-resign').onclick = () => {
    if (S.over) return;
    modal(box => {
      box.append(el('h2', '', 'Menyerah?'));
      if (S.mode === 'local') box.append(el('p', '', (S.game.turn === 'w' ? 'Putih' : 'Hitam') + ' (yang sedang jalan) menyerah.'));
      const b = el('div', 'btns');
      b.append(btn('Ya, menyerah', 'danger', () => {
        closeModal();
        if (S.mode === 'online') guarded(async () => applyRoom(await ChessNet.resign(S.net.id)));
        else { S.aiToken++; S.thinking = false; finish({ over: true, result: (S.mode === 'single' ? S.my : S.game.turn) === 'w' ? '0-1' : '1-0', reason: 'resign' }); }
      }), btn('Batal', 'secondary', closeModal));
      box.appendChild(b);
    });
  };
  $('#btn-draw').onclick = () => {
    if (S.over) return;
    if (S.mode === 'online') return guarded(async () => { applyRoom(await ChessNet.draw(S.net.id, 'offer')); toast('Tawaran remis dikirim'); });
    if (S.mode === 'local') return modal(box => {
      box.append(el('h2', '', 'Remis?'), el('p', '', 'Kedua pemain setuju mengakhiri game seri.'));
      const b = el('div', 'btns'); b.append(btn('Setuju remis', 'primary', () => { closeModal(); finish({ over: true, result: '1/2-1/2', reason: 'draw-agreed' }); }), btn('Batal', 'secondary', closeModal)); box.appendChild(b);
    });
    if (S.game.history.length < 20) return toast('Komputer menolak remis (masih terlalu awal)');
    toast('Komputer mempertimbangkan…');
    const g = S.game;
    Engine.analyse(g, 3, 500).then(a => {
      if (S.game !== g || S.over) return;
      const botScore = S.my === 'w' ? -a.score : a.score;
      if (botScore <= 25) { S.aiToken++; S.thinking = false; finish({ over: true, result: '1/2-1/2', reason: 'draw-agreed' }); }
      else toast('Komputer menolak remis');
    });
  };
  $('#btn-takeback').onclick = () => guarded(async () => {
    const r = await ChessNet.takeback(S.net.id, 'offer'); S.net.tb = true; S.net.tbLen = (r.moves || []).length; applyRoom(r); toast('Permintaan takeback dikirim');
  });
  $('#btn-tb-yes').onclick = () => guarded(async () => {
    const room = S.net.room, len = (room.moves || []).length, k = Math.min(room.turn === room.takeback_by ? 2 : 1, len);
    const g = new Game(); for (let i = 0; i < len - k; i++) g.play(S.game.history[i].move);
    applyRoom(await ChessNet.takeback(S.net.id, 'accept', g.fen()));
  });
  $('#btn-tb-no').onclick = () => guarded(async () => applyRoom(await ChessNet.takeback(S.net.id, 'decline')));
  $('#btn-draw-yes').onclick = () => guarded(async () => applyRoom(await ChessNet.draw(S.net.id, 'accept')));
  $('#btn-draw-no').onclick = () => guarded(async () => applyRoom(await ChessNet.draw(S.net.id, 'decline')));
  $('#btn-claim').onclick = () => guarded(async () => applyRoom(await ChessNet.claim(S.net.id)));
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  $('#chat-form').addEventListener('submit', e => { e.preventDefault(); const i = $('#chat-inp'); const t = i.value; i.value = ''; sendChat(t); });
  $$('.js-settings').forEach(b => b.onclick = openSettings);
  $$('.js-sound').forEach(b => b.onclick = () => { Sound.enabled = !Sound.enabled; syncSoundBtns(); Sound.play('move'); });

  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (e.key === 'Escape') { if (modalOpen()) closeModal(); else if (S.game && S.sel >= 0) { S.sel = -1; S.hints = []; S.premove = null; render(); } return; }
    if (k === 'm') { Sound.enabled = !Sound.enabled; syncSoundBtns(); return; }
    if (e.key === '?') { openShortcuts(); return; }
    if (!$('#screen-game').classList.contains('active') || modalOpen()) return;
    const n = S.game.history.length, cur = S.view == null ? n : S.view;
    if (e.key === 'ArrowLeft') { e.preventDefault(); setView(cur - 1, true); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (S.view != null) setView(cur + 1, true); }
    else if (e.key === 'Home') { e.preventDefault(); setView(0, true); }
    else if (e.key === 'End') { e.preventDefault(); setView(null, true); }
    else if (k === 'f') { S.flip = !S.flip; render(); }
    else if (k === 'u') { const b = $('#btn-undo'); if (!b.classList.contains('hidden') && !b.disabled) b.click(); }
    else if (k === 'h') { const b = $('#btn-hint'); if (!b.classList.contains('hidden')) b.click(); }
    else if (k === 'a') { const b = $('#btn-analysis'); if (!b.classList.contains('hidden')) b.click(); }
  });

  $('#btn-auto').onclick = async () => {
    const name = getName(); $('#btn-auto').disabled = true;
    const res = await guarded(() => ChessNet.quick(name, ...tcOf(), stats.rating.online));
    $('#btn-auto').disabled = false;
    if (res) beginOnline(res, res.room.status === 'waiting');
  };
  $('#btn-create').onclick = async () => {
    const name = getName();
    const res = await guarded(() => ChessNet.create(name, $('#inp-room').value, opt.ocolor === 'r' ? 'r' : opt.ocolor, $('#chk-public').checked, ...tcOf(), stats.rating.online));
    if (res) beginOnline(res, true);
  };
  $('#btn-join-code').onclick = () => { const c = $('#inp-code').value.trim(); if (c.length < 5) return toast('Masukkan 5 karakter kode'); joinRoom(null, c); };
  $('#btn-refresh').onclick = refreshLobby;
  $('#btn-copy-link').onclick = async () => {
    const code = $('#wait-code').textContent.trim();
    const link = location.origin + location.pathname + '?join=' + code;
    toast(await copyText(link) ? 'Tautan undangan disalin' : link);
  };
  $('#btn-wait-cancel').onclick = () => { const n = S.net; stopNet(); if (n) ChessNet.leave(n.id).catch(() => { }); ChessNet.store('chess7_room', null); S.net = null; S.mode = null; show('online'); };

  /* ---------- batch 6: kustom waktu, handikap, simpan, spark, koordinat, editor, pembukaan ---------- */
  function askCustom(id, key, b) {
    modal(box => {
      box.append(el('h2', '', 'Waktu kustom'));
      const m = el('input'), inc = el('input');
      m.type = inc.type = 'number'; m.min = 1; m.max = 180; m.value = 7; inc.min = 0; inc.max = 60; inc.value = 3;
      box.append(el('label', '', 'Menit per pemain'), m, el('label', '', 'Tambahan per langkah (detik)'), inc);
      const bb = el('div', 'btns'); bb.style.marginTop = '12px';
      bb.append(btn('Pakai', 'primary', () => {
        const mm = Math.max(1, Math.min(180, +m.value || 1)), ii = Math.max(0, Math.min(60, +inc.value || 0));
        opt[key] = `${mm * 60},${ii}`; b.textContent = `${mm}|${ii}`;
        $$(id + ' button').forEach(x => x.classList.toggle('on', x === b)); closeModal();
      }), btn('Batal', 'secondary', closeModal));
      box.appendChild(bb);
    });
  }
  function handiFen(h, my) {
    if (!h) return null;
    const rem = (s, i) => s.slice(0, i) + '1' + s.slice(i + 1), botW = my === 'b';
    let wb = 'RNBQKBNR', bb = 'rnbqkbnr', wp = 'PPPPPPPP', bp = 'pppppppp', cs = 'KQkq';
    const idx = { q: 3, r: 0, n: 1 }[h];
    if (h === 'p') { if (botW) wp = rem(wp, 5); else bp = rem(bp, 5); }
    else if (botW) { wb = rem(wb, idx); if (h === 'r') cs = cs.replace('Q', ''); }
    else { bb = rem(bb, idx); if (h === 'r') cs = cs.replace('q', ''); }
    return `${bb}/${bp}/8/8/8/8/${wp}/${wb} w ${cs} - 0 1`;
  }
  function saveGame() {
    const g = S.game;
    if (!g || S.over) { if (S.over) jset('chess7_save', null); return; }
    if (S.study || (S.mode !== 'single' && S.mode !== 'local') || !g.history.length) return;
    jset('chess7_save', { mode: S.mode, level: S.level, my: S.my, start: g.start, handi: S.handi, trainId: S.train && S.train.id, trainCustom: S.train && S.train.custom ? S.train : null,
      moves: g.history.map(h => [h.move.from, h.move.to, h.move.promo || null]), lc: S.lc ? { inc: S.lc.inc, w: lcMs('w'), b: lcMs('b') } : null });
  }
  function updateResume() {
    const sv = jget('chess7_save', null), b = $('#btn-resume');
    b.classList.toggle('hidden', !sv);
    if (sv) $('#resume-sub').textContent = `${sv.mode === 'local' ? '2 Pemain (Lokal)' : 'Lawan Komputer'} · ${sv.moves.length} langkah`;
  }
  function resumeGame() {
    const sv = jget('chess7_save', null); if (!sv) return;
    const g = new Game(sv.start);
    for (const [f, t, p] of sv.moves) { const m = g.findMove(f, t, p || undefined); if (!m) { jset('chess7_save', null); updateResume(); return toast('Gagal memuat game tersimpan'); } g.play(m); }
    S.aiToken++; S.thinking = false; S.mode = sv.mode; S.level = sv.level || 2;
    S.train = sv.trainId ? (sv.trainCustom || TRAIN.find(t => t.id === sv.trainId) || null) : null; S.customFen = S.train ? (S.train.fen || sv.start) : null;
    S.handi = sv.handi || null; opt.handi = S.handi || '0'; if (S.mode === 'single') opt.color = sv.my;
    S.game = g; S.my = sv.my; S.prevLen = undefined; S.intro = true;
    S.lc = sv.lc ? { inc: sv.lc.inc, w: sv.lc.w, b: sv.lc.b, t: Date.now() } : null; S.lowSec = 0;
    setupGameUI();
    if (S.train) $('#game-title').textContent = 'Latihan: ' + S.train.name; else if (S.handi) $('#game-title').textContent = 'Handikap · Lawan Komputer';
    show('game'); render();
    if (S.mode === 'single' && g.turn !== S.my) aiMove();
  }
  $('#btn-resume').onclick = resumeGame;
  function spark(a) {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 300 60'); svg.setAttribute('preserveAspectRatio', 'none'); svg.classList.add('spark');
    const lo = Math.min(...a), hi = Math.max(...a), rng = Math.max(1, hi - lo), pts = a.map((v, i) => `${(i / (a.length - 1) * 292 + 4).toFixed(1)},${(54 - (v - lo) / rng * 48).toFixed(1)}`).join(' ');
    const pl = document.createElementNS(NS, 'polyline'); pl.setAttribute('points', pts); pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', '#6c8cff'); pl.setAttribute('stroke-width', '2.5'); pl.setAttribute('stroke-linejoin', 'round'); svg.appendChild(pl); return svg;
  }
  const smallBoard = (host, onClick) => {
    host.textContent = ''; const cells = [];
    for (let i = 0; i < 64; i++) { const d = el('div', 'sq ' + (((i >> 3) + (i & 7)) % 2 ? 'd' : 'l')); d._idx = i; d.onclick = () => onClick(i, d); host.appendChild(d); cells.push(d); }
    return cells;
  };
  /* koordinat */
  const CO = { cells: null, run: false, score: 0, t: 0, target: -1, end: 0 };
  function coordReset() {
    if (!CO.cells) CO.cells = smallBoard($('#cboard'), coordClick);
    CO.run = false; $('#co-target').textContent = '—'; $('#co-score').textContent = '0'; $('#co-time').textContent = '30';
    $('#co-best').textContent = `Rekor: ${stats.coord}`; $('#btn-coord-start').textContent = 'Mulai';
    const flip = Math.random() < .5; $('#cboard').style.transform = flip ? 'rotate(180deg)' : ''; CO.flip = flip;
  }
  function coordNext() { let n; do { n = Math.floor(Math.random() * 64); } while (n === CO.target); CO.target = n; $('#co-target').textContent = sqName(n); }
  function coordClick(i, d) {
    if (!CO.run) return;
    const ok = i === CO.target; d.classList.add(ok ? 'ok' : 'no'); setTimeout(() => d.classList.remove('ok', 'no'), 250);
    if (ok) { CO.score++; $('#co-score').textContent = CO.score; Sound.play('move'); coordNext(); } else Sound.play('illegal');
  }
  $('#btn-coord-start').onclick = () => { coordReset(); CO.run = true; CO.score = 0; CO.end = Date.now() + 30000; coordNext(); $('#btn-coord-start').textContent = 'Ulangi'; };
  $('#cboard').addEventListener('contextmenu', e => e.preventDefault());
  setInterval(() => {
    if (!CO.run) return;
    const left = Math.max(0, Math.ceil((CO.end - Date.now()) / 1000)); $('#co-time').textContent = left;
    if (left <= 0 || !$('#screen-coord').classList.contains('active')) {
      CO.run = false; if (left > 0) return;
      const best = CO.score > stats.coord; if (best) stats.coord = CO.score; jset('chess7_stats', stats); checkAch();
      toast(`Waktu habis! Skor ${CO.score}` + (best ? ' — rekor baru!' : '')); Sound.play(best ? 'win' : 'draw'); $('#co-best').textContent = `Rekor: ${stats.coord}`;
    }
  }, 250);
  $('#btn-go-coord').onclick = () => show('coord');
  $('#btn-go-editor').onclick = () => show('editor');
  /* editor */
  const ED = { cells: null, b: Array(64).fill(''), sel: 'P', ready: false };
  const edSet = fen => { const rows = fen.split(' ')[0].split('/'); ED.b = []; rows.forEach(r => { for (const c of r) { if (/\d/.test(c)) for (let k = 0; k < +c; k++) ED.b.push(''); else ED.b.push(c); } }); };
  function edRender() {
    ED.cells.forEach((d, i) => { d.querySelectorAll('.pc').forEach(x => x.remove()); const p = ED.b[i]; if (p) d.appendChild(el('span', 'pc ' + (p === p.toUpperCase() ? 'w' : 'b'), glyph(p))); });
    $$('#epal button').forEach(b => b.classList.toggle('on', b.dataset.p === ED.sel));
  }
  function editorInit() {
    if (!ED.ready) {
      ED.ready = true; ED.cells = smallBoard($('#eboard'), (i) => { ED.b[i] = ED.sel === 'x' || ED.b[i] === ED.sel ? '' : ED.sel; edRender(); });
      const pal = $('#epal');
      for (const p of ['K', 'Q', 'R', 'B', 'N', 'P', 'x', 'k', 'q', 'r', 'b', 'n', 'p']) {
        const b = el('button'); b.dataset.p = p;
        if (p === 'x') b.textContent = '⌫'; else b.appendChild(el('span', 'pc ' + (p === p.toUpperCase() ? 'w' : 'b'), glyph(p)));
        b.onclick = () => { ED.sel = p; edRender(); }; pal.appendChild(b);
      }
      edSet(Chess.START_FEN);
    }
    edRender();
  }
  function edFen() {
    const b = ED.b; let rows = [];
    for (let r = 0; r < 8; r++) { let s = '', n = 0; for (let c = 0; c < 8; c++) { const p = b[r * 8 + c]; if (!p) n++; else { if (n) s += n; n = 0; s += p; } } if (n) s += n; rows.push(s); }
    let cs = (b[60] === 'K' && b[63] === 'R' ? 'K' : '') + (b[60] === 'K' && b[56] === 'R' ? 'Q' : '') + (b[4] === 'k' && b[7] === 'r' ? 'k' : '') + (b[4] === 'k' && b[0] === 'r' ? 'q' : '');
    return `${rows.join('/')} ${opt.eturn || 'w'} ${cs || '-'} - 0 1`;
  }
  function edValidated() {
    const fen = edFen(), b = ED.b;
    if (b.slice(0, 8).concat(b.slice(56)).some(p => p === 'P' || p === 'p')) { toast('Pion tidak boleh di baris pertama/terakhir'); return null; }
    const r = loadText(fen); if (r.error) { toast(r.error); return null; }
    const other = new Game(fen.replace(/ [wb] /, opt.eturn === 'b' ? ' w ' : ' b '));
    if (other.inCheck()) { toast('Posisi ilegal: raja lawan sedang diskak'); return null; }
    stats.flags.editor = true; jset('chess7_stats', stats); checkAch();
    return { fen, game: r.game };
  }
  seg('#seg-eturn', 'eturn');
  $('#ed-start').onclick = () => { edSet(Chess.START_FEN); edRender(); };
  $('#ed-clear').onclick = () => { ED.b = Array(64).fill(''); edRender(); };
  $('#ed-analyse').onclick = () => { const v = edValidated(); if (v) startStudy(v.game, {}, [], 'Editor posisi'); };
  $('#ed-play').onclick = () => {
    const v = edValidated(); if (!v) return;
    if (!v.game.legalMoves().length) return toast('Posisi sudah berakhir (tidak ada langkah legal)');
    S.mode = 'single'; S.level = +opt.level; S.customFen = v.fen; S.train = { id: 'ed', custom: true, name: 'Posisi kustom', fen: v.fen, goal: 'Mainkan posisi ini melawan bot level ' + LEVEL_NAME[S.level] };
    opt.color = v.game.turn; opt.stc = '0,0'; newGame();
  };
  /* pembukaan */
  const OPENINGS = [
    { n: 'Italian Game', side: 'w', m: 'e4 e5 Nf3 Nc6 Bc4 Bc5', x: 'Kembangkan gajah ke c4 menargetkan f7. Rencana: c3 & d4 untuk menguasai tengah, rokade cepat.' },
    { n: 'Ruy Lopez', side: 'w', m: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O', x: 'Pembukaan klasik: Bb5 menekan kuda c6 yang melindungi e5. Strategi jangka panjang dan sangat dihormati di level atas.' },
    { n: 'Scotch Game', side: 'w', m: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6', x: 'Membuka tengah segera dengan d4 dan membuat posisi terbuka serta aktif.' },
    { n: 'Queen\'s Gambit', side: 'w', m: 'd4 d5 c4 e6 Nc3 Nf6', x: 'Pion c4 menantang pion d5. Tidak benar-benar gambit — pion biasanya bisa direbut kembali. Posisi solid dan strategis.' },
    { n: 'London System', side: 'w', m: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6', x: 'Susunan sederhana & aman: Bf4, e3, Nf3, c3, Bd3. Mudah dipelajari dan cocok untuk pemula.' },
    { n: 'English Opening', side: 'w', m: 'c4 e5 Nc3 Nf6 Nf3 Nc6', x: 'Mengontrol d5 dari sayap. Fleksibel dan sering bertransposisi ke pembukaan lain.' },
    { n: 'Sicilian Najdorf', side: 'b', m: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', x: 'Pembelaan paling tajam terhadap 1.e4. Hitam bermain untuk kemenangan dengan serangan balik di sayap ratu.' },
    { n: 'French Defense', side: 'b', m: 'e4 e6 d4 d5 Nc3 Nf6', x: 'Struktur pion kokoh; hitam menyerang pusat putih dengan ...c5 dan ...f6 nantinya. Gajah c8 sering sulit keluar.' },
    { n: 'Caro-Kann', side: 'b', m: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5', x: 'Pembelaan sangat solid: gajah keluar dulu sebelum pion e6, sehingga tidak terkunci.' },
    { n: 'Scandinavian', side: 'b', m: 'e4 d5 exd5 Qxd5 Nc3 Qa5', x: 'Hitam langsung menantang pusat. Ratu keluar awal, jadi jaga dari serangan tempo.' },
    { n: 'Pirc Defense', side: 'b', m: 'e4 d6 d4 Nf6 Nc3 g6', x: 'Hitam membiarkan putih membangun pusat lalu menyerangnya dari sisi (fianchetto gajah g7).' },
    { n: 'King\'s Indian', side: 'b', m: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6', x: 'Hitam mengizinkan pusat besar lalu menyerangnya. Banyak game berakhir dengan serangan raja tajam.' },
    { n: 'Nimzo-Indian', side: 'b', m: 'd4 Nf6 c4 e6 Nc3 Bb4', x: 'Gajah b4 menusuk kuda c3 dan mencegah e4. Salah satu pembelaan paling terhormat terhadap 1.d4.' },
    { n: 'Slav Defense', side: 'b', m: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4', x: 'Mendukung d5 dengan c6 sehingga gajah c8 tetap bebas. Sangat solid.' }
  ];
  function openOpening(i) {
    const o = OPENINGS[i], r = parsePGN(o.m); if (r.error) return toast('Data pembukaan rusak');
    stats.flags.opens = stats.flags.opens || {}; stats.flags.opens[o.n] = 1; jset('chess7_stats', stats); checkAch();
    modal(box => {
      box.append(el('h2', '', o.n), el('p', '', o.x), el('p', '', 'Langkah: ' + r.game.history.map((h, k) => (k % 2 ? '' : (k / 2 + 1) + '. ') + h.san).join(' ')));
      const b = el('div', 'btns');
      b.append(btn('Lihat di papan', 'primary', () => { closeModal(); startStudy(r.game, {}, [], 'Pembukaan: ' + o.n); }),
        btn('Main dari posisi ini vs komputer', 'secondary', () => {
          closeModal(); S.mode = 'single'; S.level = +opt.level; S.customFen = r.game.fen();
          S.train = { id: 'op', custom: true, name: o.n, fen: r.game.fen(), goal: `Lanjutkan ${o.n} — kamu bermain ${o.side === 'w' ? 'Putih' : 'Hitam'}` };
          opt.color = o.side; opt.stc = '0,0'; newGame();
        }), btn('Tutup', 'secondary', closeModal));
      box.appendChild(b);
    });
  }
  const _rl = renderLearn;
  renderLearn = function () { _rl(); const O = $('#open-list'); O.textContent = ''; OPENINGS.forEach((o, i) => { const row = el('div', 'room'), g = el('div', 'grow'); g.append(el('b', '', o.n), el('small', '', (o.side === 'w' ? '♔ Putih' : '♚ Hitam') + ' · ' + o.m.split(' ').length + ' ply')); row.append(g, btn('Pelajari', 'mini', () => openOpening(i))); O.appendChild(row); }); };

  /* ---------- init ---------- */
  applySettings();
  Icons.apply(); syncSoundBtns(); updateResume();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
  $('#inp-name').value = ChessNet.store('chess7_name') || '';
  const joinCode = (new URLSearchParams(location.search).get('join') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  if (joinCode.length === 5) {
    history.replaceState(null, '', location.pathname);
    $('#inp-code').value = joinCode; show('online');
    if ($('#inp-name').value) joinRoom(null, joinCode); else { toast('Isi nama kamu lalu tekan Gabung'); $('#inp-name').focus(); }
  } else resume();
})();

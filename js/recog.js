/* Pengenal papan dari gambar (tanpa server/ML): potong 8×8 petak, pisahkan bidak dari latar petak,
   lalu cocokkan siluetnya dengan siluet bidak bawaan. Paling akurat untuk tangkapan layar set bidak standar
   (termasuk aplikasi ini); hasil SELALU ditinjau/dikoreksi pengguna di editor posisi. */
(function (root) {
  'use strict';
  const N = 16, GL = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
  let TPL = null;

  // siluet biner N×N dari kotak pembatas sebuah mask (w×h)
  function norm(mask, w, h) {
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, out = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const sx0 = x0 + i * bw / N, sx1 = x0 + (i + 1) * bw / N, sy0 = y0 + j * bh / N, sy1 = y0 + (j + 1) * bh / N;
      let s = 0, c = 0;
      for (let y = Math.floor(sy0); y < Math.max(Math.floor(sy0) + 1, Math.ceil(sy1)); y++) for (let x = Math.floor(sx0); x < Math.max(Math.floor(sx0) + 1, Math.ceil(sx1)); x++) { s += mask[y * w + x] ? 1 : 0; c++; }
      out[j * N + i] = s / c;
    }
    return { v: out, bw, bh };
  }
  function templates() {
    if (TPL) return TPL;
    TPL = {};
    const S = 96, cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d');
    for (const k in GL) {
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, S, S); cx.fillStyle = '#000'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.font = `${Math.round(S * .8)}px "Segoe UI Symbol","Noto Sans Symbols 2","DejaVu Sans",serif`; cx.fillText(GL[k] + '︎', S / 2, S / 2 + S * .04);
      const d = cx.getImageData(0, 0, S, S).data, m = new Uint8Array(S * S);
      for (let i = 0; i < S * S; i++) m[i] = d[i * 4] < 128 ? 1 : 0;
      TPL[k] = norm(m, S, S);
    }
    // rasio tinggi/lebar relatif terhadap tinggi terbesar (raja/ratu)
    const hmax = Math.max(...Object.values(TPL).map(t => t.bh));
    for (const k in TPL) TPL[k].rh = TPL[k].bh / hmax;
    return TPL;
  }
  const lum = (r, g, b) => .299 * r + .587 * g + .114 * b;

  // analisis satu petak (piksel RGBA w×h) → {p: 'K'|'q'|...|'' , conf}
  function cell(data, w, h) {
    const px = (x, y) => { const i = (y * w + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
    // warna latar dari sudut-sudut petak
    const cs = [], m = Math.max(2, Math.round(w * .06));
    for (const [cx0, cy0] of [[1, 1], [w - m - 1, 1], [1, h - m - 1], [w - m - 1, h - m - 1]]) for (let y = cy0; y < cy0 + m; y++) for (let x = cx0; x < cx0 + m; x++) cs.push(px(x, y));
    const bg = [0, 1, 2].map(c => cs.reduce((a, p) => a + p[c], 0) / cs.length);
    const mask = new Uint8Array(w * h), pad = Math.round(w * .08);
    let cnt = 0;
    for (let y = pad; y < h - pad; y++) for (let x = pad; x < w - pad; x++) { const p = px(x, y); const d = Math.abs(p[0] - bg[0]) + Math.abs(p[1] - bg[1]) + Math.abs(p[2] - bg[2]); if (d > 70) { mask[y * w + x] = 1; cnt++; } }
    if (cnt < w * h * .035) return { p: '', conf: 1 };
    // isi bagian dalam: piksel non-mask yang tidak terjangkau dari tepi
    const reach = new Uint8Array(w * h), st = [];
    for (let x = 0; x < w; x++) { st.push(x, (h - 1) * w + x); } for (let y = 0; y < h; y++) { st.push(y * w, y * w + w - 1); }
    while (st.length) { const i = st.pop(); if (reach[i] || mask[i]) continue; reach[i] = 1; const x = i % w, y = (i / w) | 0; if (x > 0) st.push(i - 1); if (x < w - 1) st.push(i + 1); if (y > 0) st.push(i - w); if (y < h - 1) st.push(i + w); }
    const sil = new Uint8Array(w * h); let li = 0, ln = 0;
    for (let i = 0; i < w * h; i++) { if (mask[i] || !reach[i]) { sil[i] = 1; if (!mask[i]) { const p = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]; li += lum(p[0], p[1], p[2]); ln++; } } }
    // warna bidak: kecerahan isi (bila ada bagian dalam), jika tidak, kecerahan piksel mask
    let L;
    if (ln > 12) L = li / ln; else { let a = 0, n = 0; for (let i = 0; i < w * h; i++) if (mask[i]) { a += lum(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]); n++; } L = a / Math.max(1, n); }
    const white = L > 150;
    const sg = norm(sil, w, h); if (!sg) return { p: '', conf: 1 };
    const T = templates(); let best = null, bd = 1e9, second = 1e9;
    for (const k in T) {
      let d = 0; for (let i = 0; i < N * N; i++) { const e = sg.v[i] - T[k].v[i]; d += e * e; }
      d = d / (N * N) + Math.abs((sg.bh / h) - T[k].rh * .78) * .25;
      if (d < bd) { second = bd; bd = d; best = k; } else if (d < second) second = d;
    }
    return { p: white ? best : best.toLowerCase(), conf: Math.max(0, Math.min(1, (second - bd) * 6)) };
  }
  // canvas, kotak papan {x,y,size}, blackBottom → {placement:'rnbq…/…', cells:[64 char], conf}
  function read(canvas, box, blackBottom) {
    const cx = canvas.getContext('2d', { willReadFrequently: true }), cellS = box.size / 8, cells = [];
    let conf = 0, n = 0;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const sx = Math.round(box.x + c * cellS), sy = Math.round(box.y + r * cellS), s = Math.max(8, Math.round(cellS));
      const id = cx.getImageData(sx, sy, s, s), res = cell(id.data, s, s);
      cells.push(res.p); conf += res.conf; n++;
    }
    let out = cells;
    if (blackBottom) out = cells.slice().reverse();
    return { cells: out, conf: conf / n };
  }
  root.Recog = { read, cell, templates };
})(typeof window !== 'undefined' ? window : globalThis);

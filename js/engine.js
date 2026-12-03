/* Pembungkus async untuk AI: pakai Web Worker bila bisa, jika tidak jalan di thread utama. */
(function (root) {
  'use strict';
  let worker = null, ok = true, seq = 0;
  const pending = new Map();

  function init() {
    if (worker || !ok) return;
    try {
      worker = new Worker('js/ai-worker.js');
      worker.onmessage = e => {
        const p = pending.get(e.data.id); if (!p) return;
        if (e.data.progress) { if (p.onProgress) p.onProgress(e.data); return; }
        pending.delete(e.data.id); p.resolve(e.data);
      };
      worker.onerror = () => {
        ok = false; worker = null;
        const list = Array.from(pending.values()); pending.clear();
        list.forEach(p => runSync(p.msg, p.onProgress).then(p.resolve));
      };
    } catch (e) { ok = false; worker = null; }
  }
  function runSync(msg, onProgress) {
    return new Promise(res => setTimeout(() => { try { res(ChessAI.handle(msg, onProgress)); } catch (e) { res({ error: String(e) }); } }, 20));
  }
  function call(msg, onProgress) {
    return new Promise(resolve => {
      init();
      if (!worker) return runSync(msg, onProgress).then(resolve);
      const id = ++seq; pending.set(id, { resolve, onProgress, msg });
      worker.postMessage(Object.assign({ id }, msg));
    });
  }
  const toMove = (game, m) => (m ? game.findMove(m.from, m.to, m.promo) : null);

  root.Engine = {
    best: (game, level) => call({ type: 'best', fen: game.fen(), level }).then(r => toMove(game, r.move)),
    analyse: (game, depth, time) => call({ type: 'analyse', fen: game.fen(), depth, time }).then(r => ({ move: toMove(game, r.move), san: r.san, score: r.score, mate: r.mate })),
    review: (fens, depth, time, onProgress) => call({ type: 'review', fens, depth, time }, onProgress)
  };
})(self);

/* Membuat puzzle "mat dalam 1/2 langkah" dari permainan engine vs engine (acak ringan).
   Setiap puzzle diverifikasi engine: ada TEPAT satu langkah pembuka yang memaksa mat. Jalankan: node tools/gen-puzzles.js */
const C = require('../js/chess.js'), AI = require('../js/ai.js');
const want = { 1: 12, 2: 18 }, out = { 1: [], 2: [] }, seen = new Set();
const t0 = Date.now();
function done() { return out[1].length >= want[1] && out[2].length >= want[2]; }
let games = 0;
while (!done() && Date.now() - t0 < 8 * 60 * 1000) {
  games++;
  const g = new C.Game(); let ply = 0;
  while (!g.status().over && ply < 140 && !done()) {
    const pos = g.pos, moves = pos.legal();
    const pieces = pos.b.filter(Boolean).length;
    if (ply >= 16 && pieces >= 8 && !pos.inCheck()) {
      const key = pos.key();
      if (!seen.has(key)) {
        seen.add(key);
        let n = 0, mm = AI.matingMoves(pos, 1);
        if (mm.length) n = 1; else if (out[2].length < want[2]) { mm = AI.matingMoves(pos, 2); if (mm.length) n = 2; }
        if (n && mm.length === 1 && out[n].length < want[n]) {
          out[n].push({ fen: pos.fen(), n, side: pos.turn, solution: g.san(mm[0]) });
          process.stderr.write(`puzzle ${n}: ${out[1].length}/${want[1]} ${out[2].length}/${want[2]}\n`);
        }
      }
    }
    // pilih langkah: engine level 1 (noise besar) agar permainan beragam
    const m = (Math.random() < 0.25) ? moves[Math.floor(Math.random() * moves.length)] : AI.bestMove(g, 1);
    g.play(m); ply++;
  }
}
const list = out[1].concat(out[2]).map((p, i) => Object.assign({ id: i + 1 }, p));
require('fs').writeFileSync(__dirname + '/../js/puzzles.js',
  '/* Dihasilkan oleh tools/gen-puzzles.js — setiap puzzle diverifikasi engine (langkah pembuka unik). */\nself.PUZZLES = ' + JSON.stringify(list, null, 0).replace(/\},\{/g, '},\n{') + ';\n');
console.error('selesai', list.length, 'puzzle,', games, 'game,', ((Date.now() - t0) / 1000).toFixed(0) + 's');

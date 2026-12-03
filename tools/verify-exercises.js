// Memeriksa latihan papan & FEN pelajaran: node tools/verify-exercises.js
const C = require('../js/chess.js'); global.Chess = C; const AI = require('../js/ai.js'); const Learn = require('../js/learn.js');
const norm = s => s.replace(/[+#!?]+/g, '');
let bad = 0;
for (const ex of Learn.EX.filter(e => e.fen)) {
  let g; try { g = new C.Game(ex.fen); } catch (e) { console.log('FEN ERR', ex.id); bad++; continue; }
  const legal = g.legalMoves().map(m => g.san(m));
  const okLegal = ex.ans.every(a => legal.includes(a));
  const a = AI.analyse(g, 6, 2500), best = g.san(a.move);
  const mate1 = legal.filter(s => s.endsWith('#'));
  const pass = okLegal && norm(best) === norm(ex.ans[0]);
  if (!pass) { bad++; console.log('FAIL', ex.id, 'ans', ex.ans, 'legal?', okLegal, 'engine', best, a.score, 'mate1', mate1.join(',')); }
  else console.log('ok  ', ex.id, best, a.score);
}
for (const l of Learn.LESSONS) { try { new C.Game(l.fen); } catch (e) { console.log('LESSON FEN ERR', l.id); bad++; } for (const [f, t] of l.arr) if (!/^[a-h][1-8]$/.test(f + '') || !/^[a-h][1-8]$/.test(t)) { console.log('ARROW', l.id); bad++; } for (const id of l.ex) if (!Learn.EX.find(e => e.id === id)) { console.log('MISSING EX', l.id, id); bad++; } }
for (const e of Learn.EX.filter(e => e.q)) if (e.o[0].length !== e.o[1].length) { console.log('OPT MISMATCH', e.id); bad++; }
console.log(bad ? 'BAD ' + bad : 'ALL GOOD');

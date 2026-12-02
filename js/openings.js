/* Daftar nama pembukaan populer (cocok berdasarkan awalan langkah, diambil yang terpanjang). */
(function (root) {
  'use strict';
  const L = [
    ['e4', "Pembukaan Pion Raja"], ['e4 e5', 'Open Game'], ['e4 e5 Nf3', "King's Knight Opening"], ['e4 e5 Nf3 Nc6', "King's Knight Opening"],
    ['e4 e5 Nf3 Nc6 Bb5', 'Ruy Lopez'], ['e4 e5 Nf3 Nc6 Bb5 a6', 'Ruy Lopez: Morphy Defense'], ['e4 e5 Nf3 Nc6 Bb5 Nf6', 'Ruy Lopez: Berlin Defense'],
    ['e4 e5 Nf3 Nc6 Bc4', 'Italian Game'], ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'Giuoco Piano'], ['e4 e5 Nf3 Nc6 Bc4 Nf6', 'Two Knights Defense'],
    ['e4 e5 Nf3 Nc6 d4', 'Scotch Game'], ['e4 e5 Nf3 Nc6 Nc3 Nf6', 'Four Knights Game'], ['e4 e5 Nf3 Nf6', "Petrov's Defense"], ['e4 e5 Nf3 d6', 'Philidor Defense'],
    ['e4 e5 f4', "King's Gambit"], ['e4 e5 f4 exf4', "King's Gambit Accepted"], ['e4 e5 Nc3', 'Vienna Game'], ['e4 e5 Bc4', "Bishop's Opening"],
    ['e4 e5 d4 exd4', 'Center Game'], ['e4 c5', 'Sicilian Defense'], ['e4 c5 Nf3 d6', 'Sicilian: Modern Variations'], ['e4 c5 Nf3 Nc6', 'Sicilian: Old Sicilian'],
    ['e4 c5 Nf3 e6', 'Sicilian: Paulsen/Kan'], ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'Sicilian: Najdorf Variation'], ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', 'Sicilian: Dragon Variation'],
    ['e4 c5 c3', 'Sicilian: Alapin Variation'], ['e4 c5 Nc3', 'Sicilian: Closed'], ['e4 e6', 'French Defense'], ['e4 e6 d4 d5', 'French Defense: Main Line'],
    ['e4 e6 d4 d5 Nc3', 'French Defense: Classical / Winawer'], ['e4 e6 d4 d5 e5', 'French Defense: Advance Variation'], ['e4 c6', 'Caro-Kann Defense'], ['e4 c6 d4 d5', 'Caro-Kann: Main Line'],
    ['e4 c6 d4 d5 e5', 'Caro-Kann: Advance Variation'], ['e4 d5', 'Scandinavian Defense'], ['e4 d6', 'Pirc Defense'], ['e4 d6 d4 Nf6 Nc3 g6', 'Pirc Defense: Classical'],
    ['e4 g6', 'Modern Defense'], ['e4 Nf6', "Alekhine's Defense"],
    ['d4', "Pembukaan Pion Ratu"], ['d4 d5', "Queen's Pawn Game"], ['d4 d5 c4', "Queen's Gambit"], ['d4 d5 c4 e6', "Queen's Gambit Declined"], ['d4 d5 c4 dxc4', "Queen's Gambit Accepted"],
    ['d4 d5 c4 c6', 'Slav Defense'], ['d4 d5 Bf4', 'London System'], ['d4 d5 Nf3 Nf6 Bf4', 'London System'], ['d4 Nf6', 'Indian Defense'], ['d4 Nf6 c4 g6', "King's Indian Defense"],
    ['d4 Nf6 c4 g6 Nc3 Bg7', "King's Indian Defense: Main"], ['d4 Nf6 c4 g6 Nc3 d5', 'Grünfeld Defense'], ['d4 Nf6 c4 e6 Nc3 Bb4', 'Nimzo-Indian Defense'],
    ['d4 Nf6 c4 e6 Nf3 b6', "Queen's Indian Defense"], ['d4 Nf6 c4 e6', 'Indian: Queen\'s / Nimzo Setup'], ['d4 Nf6 Bg5', 'Trompowsky Attack'], ['d4 f5', 'Dutch Defense'],
    ['d4 e6', 'Pembukaan Pion Ratu: Franco-Indian'], ['d4 d6', 'Pembukaan Pion Ratu: Old Indian'],
    ['c4', 'English Opening'], ['c4 e5', 'English: Reversed Sicilian'], ['c4 c5', 'English: Symmetrical'], ['Nf3', 'Réti / Zukertort Opening'], ['Nf3 d5', 'Réti Opening'],
    ['f4', "Bird's Opening"], ['b3', 'Nimzo-Larsen Attack'], ['g3', "King's Fianchetto Opening"], ['b4', 'Polish Opening'], ['Nc3', 'Dunst Opening']
  ].map(([m, n]) => [m.split(' '), n]);

  const clean = s => s.replace(/[+#]/g, '');
  function find(sanList) {
    const h = sanList.map(clean);
    let best = null;
    for (const [mv, name] of L) {
      if (mv.length > h.length) continue;
      let ok = true;
      for (let i = 0; i < mv.length; i++) if (mv[i] !== h[i]) { ok = false; break; }
      if (ok && (!best || mv.length >= best[0].length)) best = [mv, name];
    }
    return best ? best[1] : null;
  }
  root.Openings = { find };
})(self);

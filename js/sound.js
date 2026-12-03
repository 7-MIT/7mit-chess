/* Efek suara catur disintesis dengan Web Audio (tanpa file audio). */
(function (root) {
  'use strict';
  let ctx = null, on = true, noiseBuf = null;
  try { on = localStorage.getItem('chess7_sound') !== '0'; } catch (e) { }

  function ac() {
    if (!ctx) { const A = root.AudioContext || root.webkitAudioContext; if (!A) return null; try { ctx = new A(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume().catch(() => { });
    return ctx;
  }
  let master = null, vol = 0.8;
  try { const v = parseFloat(localStorage.getItem('chess7_vol')); if (!isNaN(v)) vol = Math.min(1, Math.max(0, v)); } catch (e) { }
  function out() {
    if (!master) { master = ctx.createGain(); master.gain.value = vol; master.connect(ctx.destination); }
    return master;
  }
  function noise() {
    if (noiseBuf) return noiseBuf;
    const n = ctx.sampleRate * 0.25, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (noiseBuf = b);
  }
  function env(g, t, a, d, peak) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  // bunyi "tok" kayu: ledakan noise terfilter + dentum sinus
  function knock(t, o) {
    o = Object.assign({ freq: 1300, q: 1.4, gain: 0.55, dur: 0.07, thud: 150 }, o);
    const src = ctx.createBufferSource(); src.buffer = noise();
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = o.freq; f.Q.value = o.q;
    const g = ctx.createGain(); env(g, t, 0.003, o.dur, o.gain);
    src.connect(f); f.connect(g); g.connect(out()); src.start(t); src.stop(t + o.dur + 0.05);
    const s = ctx.createOscillator(); s.type = 'sine'; s.frequency.setValueAtTime(o.thud * 1.6, t); s.frequency.exponentialRampToValueAtTime(o.thud, t + 0.05);
    const g2 = ctx.createGain(); env(g2, t, 0.003, o.dur + 0.04, o.gain * 0.9);
    s.connect(g2); g2.connect(out()); s.start(t); s.stop(t + o.dur + 0.1);
  }
  function tone(t, freq, dur, type, gain, slideTo) {
    const o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = ctx.createGain(); env(g, t, 0.01, dur, gain || 0.2);
    o.connect(g); g.connect(out()); o.start(t); o.stop(t + dur + 0.05);
  }

  const SOUNDS = {
    move: t => knock(t),
    capture: t => { knock(t, { freq: 800, gain: 0.8, dur: 0.1, thud: 110 }); knock(t + 0.05, { freq: 1700, gain: 0.35, dur: 0.05, thud: 200 }); },
    castle: t => { knock(t); knock(t + 0.11, { freq: 1100, thud: 130 }); },
    promote: t => [523, 659, 784, 1047].forEach((f, i) => tone(t + i * 0.07, f, 0.18, 'triangle', 0.18)),
    check: t => { knock(t, { gain: 0.5 }); tone(t + 0.04, 880, 0.14, 'square', 0.1); tone(t + 0.14, 1175, 0.2, 'square', 0.1); },
    mate: t => {
      knock(t, { freq: 700, gain: 0.9, dur: 0.12, thud: 90 });
      [392, 311, 262].forEach((f, i) => { tone(t + 0.12 + i * 0.16, f, 0.5, 'sawtooth', 0.09); tone(t + 0.12 + i * 0.16, f / 2, 0.55, 'sine', 0.2); });
    },
    win: t => [523, 659, 784, 1047].forEach((f, i) => { tone(t + i * 0.11, f, 0.35, 'triangle', 0.2); tone(t + i * 0.11, f * 2, 0.25, 'sine', 0.06); }),
    lose: t => [440, 392, 330, 262].forEach((f, i) => tone(t + i * 0.16, f, 0.4, 'triangle', 0.18)),
    draw: t => { tone(t, 440, 0.3, 'triangle', 0.18); tone(t + 0.2, 440, 0.4, 'triangle', 0.18); },
    start: t => { knock(t, { freq: 1000, gain: 0.35 }); knock(t + 0.12, { freq: 1500, gain: 0.35 }); tone(t + 0.12, 660, 0.2, 'sine', 0.1); },
    low: t => tone(t, 1050, 0.06, 'square', 0.08),
    notify: t => { tone(t, 660, 0.1, 'sine', 0.18); tone(t + 0.09, 880, 0.16, 'sine', 0.18); },
    illegal: t => tone(t, 150, 0.14, 'square', 0.1, 90),
    correct: t => { tone(t, 784, 0.12, 'triangle', 0.2); tone(t + 0.1, 1175, 0.25, 'triangle', 0.2); }
  };

  const Sound = {
    get enabled() { return on; },
    set enabled(v) { on = !!v; try { localStorage.setItem('chess7_sound', on ? '1' : '0'); } catch (e) { } },
    play(kind) {
      if (!on || !SOUNDS[kind]) return;
      const c = ac(); if (!c) return;
      try { SOUNDS[kind](c.currentTime + 0.01); } catch (e) { }
    },
    get volume() { return vol; },
    set volume(v) { vol = Math.min(1, Math.max(0, v)); try { localStorage.setItem('chess7_vol', String(vol)); } catch (e) { } if (master) master.gain.value = vol; },
    unlock() { ac(); }
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { if (on) ac(); }, { passive: true }));
  root.Sound = Sound;
})(self);

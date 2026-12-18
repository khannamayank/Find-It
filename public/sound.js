// Sound effects generated with the Web Audio API - no audio files needed.
window.SFX = (function () {
  let ctx = null, muted = false;
  try { muted = localStorage.getItem("fi_muted") === "1"; } catch (e) {}

  function init() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  // Browsers (especially iOS) only allow audio after a user gesture
  ["pointerdown", "touchstart", "keydown"].forEach(ev => document.addEventListener(ev, init, { passive: true }));

  function tone(freq, start, dur, type, vol, endFreq) {
    if (muted) return; const c = init(); if (!c) return;
    const t = c.currentTime + start, o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  const seq = (notes, step, dur, type, vol) => notes.forEach((f, i) => tone(f, i * step, dur, type, vol));

  return {
    init,
    isMuted: () => muted,
    setMuted(m) { muted = !!m; try { localStorage.setItem("fi_muted", muted ? "1" : "0"); } catch (e) {} },
    click:    () => tone(520, 0, 0.06, "triangle", 0.12),
    blip:     () => seq([660, 880], 0.07, 0.09, "sine", 0.14),            // new round
    tick:     () => tone(740, 0, 0.12, "square", 0.1),                    // countdown
    go:       () => tone(1175, 0, 0.35, "square", 0.12),
    warn:     () => tone(900, 0, 0.08, "square", 0.08),                   // last 3 seconds
    correct:  () => seq([523, 659, 784, 1047], 0.07, 0.16, "triangle", 0.22),
    wrong:    () => tone(220, 0, 0.28, "sawtooth", 0.16, 110),
    lose:     () => seq([392, 330, 262], 0.13, 0.22, "triangle", 0.2),    // lost a round
    timeout:  () => tone(300, 0, 0.4, "sine", 0.18, 150),
    join:     () => seq([660, 990], 0.1, 0.18, "sine", 0.18),             // player joined lobby
    gameWin:  () => seq([523, 659, 784, 659, 784, 1047, 1319], 0.11, 0.24, "triangle", 0.24),
    gameLose: () => seq([440, 392, 349, 262], 0.2, 0.35, "sawtooth", 0.12)
  };
})();

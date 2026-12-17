'use strict';
MODES.breathe = function () {
  const IN = 4, OUT = 6, t0 = performance.now(), STEPS = 24;
  let pad = null, phase = '', secs = -1;
  show('Breathe', 'In', 'Breathe in as the light spreads, out as it shrinks. Press any key to stop.');
  const startPad = () => {
    const g = ac.createGain(), f = ac.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 400;
    const osc = [110, 164.8, 220, 277.2, 329.6].map((hz, i) => { const o = ac.createOscillator(); o.type = i < 2 ? 'triangle' : 'sine'; o.frequency.value = hz; o.detune.value = i * 3 - 6; o.connect(f); o.start(); return o; });
    f.connect(g).connect(ac.destination); pad = { g, f, osc };
  };
  const frame = () => {
    const t = (performance.now() - t0) / 1000, p = t % (IN + OUT), inhale = p < IN;
    const ease = u => (1 - Math.cos(Math.PI * u)) / 2, lv = inhale ? ease(p / IN) : 1 - ease((p - IN) / OUT);
    for (let i = 0; i < N; i++) {
      const d = Math.hypot(i % COLS - 2, (i / COLS | 0) - 1), v = Math.max(0, Math.min(1, .25 + lv * 2.9 - d));
      const q = Math.round(v * STEPS) / STEPS;
      blank(i, `rgb(${Math.round(8 + 70 * q)},${Math.round(20 + 165 * q)},${Math.round(30 + 160 * q)})`);
    }
    const s = t | 0, ph = inhale ? 'In' : 'Out';
    if (ph !== phase || s !== secs) { phase = ph; secs = s; show(null, ph); $('title').textContent = `Breathe  ${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; }
    const audible = soundOn && ac && ac.state === 'running' && music.paused;
    if (audible && !pad) startPad();
    if (pad) { pad.g.gain.setTargetAtTime(audible ? .025 + lv * .05 : 0, ac.currentTime, .15); pad.f.frequency.setTargetAtTime(300 + lv * 500, ac.currentTime, .2); }
  };
  frame(); every(frame, 70);
  if (music.src && soundOn) music.play().catch(() => {});
  else if (soundOn && (!ac || ac.state !== 'running')) $('track').textContent = 'Click anywhere on this page once to allow sound.';
  return {
    down() { if (performance.now() - t0 > 600) go('menu'); },
    stop() { music.pause(); if (pad) { const { g, osc } = pad; g.gain.setTargetAtTime(0, ac.currentTime, .2); osc.forEach(o => o.stop(ac.currentTime + 1.2)); } }
  };
};

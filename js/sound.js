'use strict';
/* ---------- Sound ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('deck-' + k); return v === null ? d : +v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('deck-' + k, v); } catch {} }
};
let ac = null, soundOn = !!store.get('sound', 1), brightness = store.get('bright', 70);
// Browsers only allow sound after a click or key press on the page itself; deck presses don't count.
function wake() { ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); }
addEventListener('pointerdown', wake); addEventListener('keydown', wake);
function beep(f, len = .08, type = 'square', vol = .05) {
  if (!soundOn || !ac || ac.state !== 'running') return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
}
const tune = (notes, gap = 90) => notes.forEach((f, i) => later(() => beep(f, .12), i * gap));

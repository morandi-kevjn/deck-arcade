'use strict';
/* ---------- Modes ---------- */
let mode = null, timers = [], holdHome = 0;
const every = (fn, ms) => { const t = setInterval(fn, ms); timers.push(t); return t; };
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const show = (title, big, hint) => {
  if (title !== null) $('title').textContent = title;
  if (big !== null) $('big').textContent = big;
  if (hint !== undefined) $('hint').textContent = hint;
};
function go(name) {
  timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = [];
  if (mode && mode.stop) mode.stop();
  document.body.className = name;
  for (let i = 0; i < N; i++) blank(i);
  clearTimeout(holdHome);
  mode = MODES[name](); mode.name = name;
  $('leave').textContent = name === 'kettle' ? 'Hold the two lower keys on the left for one second' : 'Hold the top-left key for one second';
}
/* Keys from the deck, the mouse and the keyboard all arrive here.
   Holding a mode's "home" keys for one second returns to the menu (default: the top-left key). */
const pressed = new Set();
const homeHeld = () => mode.name !== 'menu' && (mode.home || [0]).every(k => pressed.has(k));
function press(i) {
  faces[i].classList.add('down'); pressed.add(i);
  clearTimeout(holdHome);
  if (homeHeld()) holdHome = setTimeout(() => go('menu'), 1000);
  if (mode.down) mode.down(i);
}
function release(i) {
  faces[i].classList.remove('down'); pressed.delete(i);
  if (!homeHeld()) clearTimeout(holdHome);
  if (mode.up) mode.up(i);
}
addEventListener('keydown', e => {
  if (e.key === 'Escape') return go('menu');
  const k = mode.keys && mode.keys[e.key];
  if (k !== undefined) { e.preventDefault(); if (!e.repeat) press(k); }
});
addEventListener('keyup', e => { const k = mode.keys && mode.keys[e.key]; if (k !== undefined) release(k); });
addEventListener('blur', () => [...pressed].forEach(release));

const MODES = {}; // each file in js/games adds one

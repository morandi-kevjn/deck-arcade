'use strict';
MODES.whack = function () {
  let score = 0, left = 30, over = false, ready = true, up = new Map(), best = store.get('whack', 0);
  const GRASS = '#1d4a2c';
  const status = () => show(null, `${score} pts, ${left}s`);
  show('Whack-a-mole', '', 'Hit moles before they hide: 1 point. Red bombs cost 2. You have 30 seconds and they get faster.');
  for (let i = 0; i < N; i++) blank(i, GRASS); status();
  const pop = () => {
    if (over) return;
    const free = [...Array(N).keys()].filter(i => !up.has(i));
    const i = free[Math.random() * free.length | 0], bomb = Math.random() < .2, life = 600 + left * 22;
    sprite(i, bomb ? 'bomb' : 'mole', GRASS);
    up.set(i, { bomb, t: later(() => { up.delete(i); blank(i, GRASS); }, life) });
    later(pop, 280 + left * 16);
  };
  later(pop, 500);
  every(() => {
    if (over || --left > 0) { if (!over) status(); return; }
    over = true; ready = false; up.forEach(u => clearTimeout(u.t)); up.clear();
    const record = score > best; if (record) { best = score; store.set('whack', best); }
    for (let i = 0; i < N; i++) blank(i); number(score, 6, record ? INK.y : INK.w); sprite(12, 'again', '#a53317');
    show(null, `${score} pts`, record ? 'New best! Press the red key to play again.' : `Best so far: ${best}. Press the red key to play again.`);
    tune([520, 660, 780]); later(() => ready = true, 700);
  }, 1000);
  return { down(i) {
    if (over) { if (ready && i === 12) go('whack'); return; }
    const u = up.get(i); if (!u) return;
    clearTimeout(u.t); up.delete(i);
    score = Math.max(0, score + (u.bomb ? -2 : 1)); beep(u.bomb ? 120 : 880, u.bomb ? .25 : .07); status();
    blank(i, u.bomb ? INK.r : INK.y); later(() => { if (!over && !up.has(i)) blank(i, GRASS); }, 120);
  } };
};

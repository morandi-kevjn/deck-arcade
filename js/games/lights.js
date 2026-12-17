'use strict';
MODES.lights = function () {
  let on, moves, level = 1, lock = false;
  const flip = i => { const r = i / COLS | 0, c = i % COLS;
    [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([a, b]) => { if (a >= 0 && b >= 0 && a < ROWS && b < COLS) on[a * COLS + b] ^= 1; }); };
  const draw = () => { on.forEach((v, i) => blank(i, v ? INK.y : '#1b2d3a')); show(null, `Level ${level}, ${moves} moves`); };
  const deal = () => { // scrambled by legal moves, so every board can be solved
    do { on = Array(N).fill(0); [...Array(N).keys()].sort(() => Math.random() - .5).slice(0, Math.min(level + 1, 9)).forEach(flip); } while (!on.some(Boolean));
    moves = 0; lock = false; draw();
  };
  show('Lights Out', '', 'Turn every key dark. Each press flips that key and its neighbours above, below, left and right.');
  deal();
  return { down(i) {
    if (lock) return;
    flip(i); moves++; beep(on[i] ? 520 : 390); draw();
    if (!on.some(Boolean)) { lock = true; tune([520, 660, 780, 1040]); later(() => { for (let k = 0; k < N; k++) blank(k, INK.g); }, 250); later(() => { level++; deal(); }, 1300); }
  } };
};

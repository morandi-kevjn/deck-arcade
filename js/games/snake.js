'use strict';
MODES.snake = function () {
  const W = 20, H = 15, S = 20, x = $('screen').getContext('2d');
  let body, dir, queue, food, score, dead, paused, best = store.get('snake', 0), tick;
  const place = () => { do food = [Math.random() * W | 0, Math.random() * H | 0]; while (body.some(p => p[0] === food[0] && p[1] === food[1])); };
  const draw = () => {
    x.fillStyle = BLACK; x.fillRect(0, 0, 400, 300);
    x.fillStyle = INK.r; x.fillRect(food[0] * S + 3, food[1] * S + 3, S - 6, S - 6);
    body.forEach((p, i) => { x.fillStyle = dead ? INK.s : i ? INK.g : INK.w; x.fillRect(p[0] * S + 1, p[1] * S + 1, S - 2, S - 2); });
    show(null, dead ? `Game over: ${score}` : paused ? 'Paused' : `${score}  (best ${best})`);
    text(4, score, INK.y); sprite(12, dead ? 'again' : 'pause', dead ? '#a53317' : BLACK);
  };
  const loop = () => {
    tick = later(loop, Math.max(70, 170 - score * 4));
    if (paused || dead) return;
    if (queue.length) dir = queue.shift();
    const h = [body[0][0] + dir[0], body[0][1] + dir[1]], eat = h[0] === food[0] && h[1] === food[1];
    if (h[0] < 0 || h[1] < 0 || h[0] >= W || h[1] >= H || body.slice(0, eat ? undefined : -1).some(p => p[0] === h[0] && p[1] === h[1])) {
      dead = true; if (score > best) { best = score; store.set('snake', best); }
      tune([300, 220, 150], 110);
    } else { body.unshift(h); if (eat) { score++; beep(700); place(); } else body.pop(); }
    draw();
  };
  const start = () => { body = [[6, 7], [5, 7], [4, 7]]; dir = [1, 0]; queue = []; score = 0; dead = paused = false; place(); draw(); };
  show('Snake', '', 'Steer with the four arrow keys on the deck. The key below them pauses, or restarts after a crash.');
  [[2, 0], [8, 1], [7, 2], [6, 3]].forEach(([k, t]) => sprite(k, 'up', '#23483c', t));
  start(); loop();
  const D = { 2: [0, -1], 8: [1, 0], 7: [0, 1], 6: [-1, 0] };
  return { keys: { ArrowUp: 2, ArrowLeft: 6, ArrowDown: 7, ArrowRight: 8 }, down(i) {
    if (i === 12) { if (dead) start(); else { paused = !paused; draw(); } return; }
    const d = D[i], last = queue[queue.length - 1] || dir;
    if (d && queue.length < 2 && d[0] !== -last[0] && d[1] !== -last[1]) queue.push(d);
  } };
};

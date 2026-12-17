'use strict';
/* Kettle Run: a platformer shown on the 4x3 keys to the right of the left column.
   Everything is measured in "art pixels": 1 art px = 3 key px, 1 tile = 8 art px.
   A key shows 3x3 tiles and the plastic between two keys hides exactly 1 tile,
   so the picture stays continuous, like looking through a window frame. */

/* ---------- Levels ----------
   A level is a list of 16-tile chunks. Each chunk gives six of the eleven tile rows:
   [1 above top shelf, 2 top shelf, 5 above middle shelf, 6 middle shelf, 9 above floor, 10 floor]
   # floor   = shelf (jump up through it)   x box   l tea leaf   i ice cube   c candle   s start   g goal */
const KETTLE_ROWS = [1, 2, 5, 6, 9, 10];
const E16 = '................', FLOOR = '################';
const CHUNKS = {
  start:  [E16, E16, E16, E16, '..s......l.l.l..', FLOOR],
  pit:    [E16, E16, '......lll.......', E16, E16, '######...#######'],
  shelf:  [E16, E16, '....l.l.l.......', '....=====.......', '..........i.....', FLOOR],
  tower:  ['.........l.l.l..', '........=======.', '..l.............', '.=====..........', '......i...i.....', FLOOR],
  sink:   [E16, E16, '.....l.l.l......', '.....=====......', E16, '####.......#####'],
  boxes:  [E16, E16, '............l...', E16, '....x..i...x....', FLOOR],
  steps:  [E16, E16, E16, E16, '........l.......', '####...###...###'],
  high:   ['....l..l..l.....', '...==..==..==...', E16, '==..............', E16, '###..........###'],
  icy:    [E16, E16, '......l..l......', E16, '....i...i...i...', FLOOR],
  candle: [E16, E16, E16, E16, '.......c........', FLOOR],
  goal:   [E16, E16, E16, E16, '..l.l.l...g.....', FLOOR]
};
const KETTLE_LEVELS = [
  ['start', 'shelf', 'pit', 'boxes', 'candle', 'tower', 'goal'],
  ['start', 'steps', 'icy', 'sink', 'candle', 'tower', 'pit', 'boxes', 'goal'],
  ['start', 'icy', 'sink', 'steps', 'candle', 'shelf', 'high', 'candle', 'icy', 'steps', 'tower', 'goal']
];

/* ---------- Rules (no drawing here, so they can be tested alone) ---------- */
const KW = 10, KH = 11; // kettle hit box
function kettleLevel(n) {
  const names = KETTLE_LEVELS[n], w = names.length * 16, tiles = Array.from({ length: 11 }, () => Array(w).fill('.'));
  const s = { w, tiles, leaves: [], ice: [], candles: [], goal: null, x: 0, y: 0, vx: 0, vy: 0, face: 1, ground: false,
    coyote: 0, want: 0, burst: true, safe: 0, flames: 3, got: 0, t: 0, puffs: [], events: [], won: false, dead: false, home: [0, 0] };
  names.forEach((name, c) => CHUNKS[name].forEach((line, r) => [...line].forEach((ch, i) => {
    const tx = c * 16 + i, ty = KETTLE_ROWS[r], x = tx * 8, y = ty * 8;
    if ('#=x'.includes(ch)) tiles[ty][tx] = ch;
    else if (ch === 'l') s.leaves.push({ x, y });
    else if (ch === 'i') s.ice.push({ x, y, v: -14 });
    else if (ch === 'c') s.candles.push({ x, y, lit: false });
    else if (ch === 'g') s.goal = { x, y };
    else if (ch === 's') { s.x = x; s.y = 80 - KH; s.home = [s.x, s.y]; }
  })));
  return s;
}
const tileAt = (s, x, y) => {
  const tx = Math.floor(x / 8), ty = Math.floor(y / 8);
  return tx < 0 || tx >= s.w ? 'x' : ty < 0 || ty > 10 ? '.' : s.tiles[ty][tx];
};
const isWall = t => t === '#' || t === 'x';
function kettleHurt(s, fell) {
  if (!fell && s.safe > 0) return;
  s.flames--; s.safe = 1.6; s.events.push('hurt');
  if (s.flames <= 0) { s.dead = true; return; }
  if (fell) { [s.x, s.y] = s.home; s.vx = s.vy = 0; } else { s.vy = -80; s.vx = -50 * s.face; }
}
// One step of the game. input: {right, left, act}; act is true only on the step where jump was pressed.
function kettleStep(s, input, dt) {
  if (s.won || s.dead) return;
  s.t += dt; s.safe -= dt; s.coyote -= dt; s.want -= dt;
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir) s.face = dir;
  const goal = dir * 48, rate = (dir ? (s.ground ? 320 : 220) : (s.ground ? 320 : 30)) * dt;
  s.vx += Math.max(-rate, Math.min(rate, goal - s.vx));

  if (input.act) s.want = .12;
  if (s.want > 0 && s.coyote > 0) { s.vy = -153; s.want = s.coyote = 0; s.ground = false; s.events.push('jump'); }
  else if (input.act && !s.ground && s.burst && s.coyote <= 0) {
    // Steam burst: a second, smaller hop that melts every ice cube just below
    s.burst = false; s.want = 0; s.vy = -112; s.events.push('burst');
    for (let i = 0; i < 7; i++) s.puffs.push({ x: s.x + i * 2 - 1, y: s.y + KH, vx: (i - 3) * 9, vy: 45 + i % 3 * 12, t: .5 });
    s.ice = s.ice.filter(c => {
      const hit = Math.abs(c.x + 4 - s.x - KW / 2) < 15 && c.y + 8 > s.y && c.y < s.y + KH + 36;
      if (hit) { s.got++; s.events.push('melt'); for (let i = 0; i < 4; i++) s.puffs.push({ x: c.x + i * 2, y: c.y, vx: (i - 1.5) * 8, vy: -20, t: .7 }); }
      return !hit;
    });
  }

  s.vy = Math.min(190, s.vy + 300 * dt);
  const nx = s.x + s.vx * dt, edge = s.vx > 0 ? nx + KW - .01 : nx;
  if ([s.y + 1, s.y + KH / 2, s.y + KH - .5].some(y => isWall(tileAt(s, edge, y)))) s.vx = 0; else s.x = nx;

  const was = s.y + KH; s.y += s.vy * dt; s.ground = false;
  const feet = s.y + KH, row = Math.floor(feet / 8) * 8;
  if (s.vy >= 0) {
    for (const x of [s.x + 1, s.x + KW - 1]) {
      const t = tileAt(s, x, feet);
      if (isWall(t) && was <= row + 4 || t === '=' && was <= row + .01) { s.y = row - KH; s.vy = 0; s.ground = true; s.coyote = .09; s.burst = true; break; }
    }
  } else if ([s.x + 1, s.x + KW - 1].some(x => isWall(tileAt(s, x, s.y)))) s.vy = 0;
  if (s.y > 92) return kettleHurt(s, true);

  const near = (o, w, h) => o.x < s.x + KW && o.x + w > s.x && o.y < s.y + KH && o.y + h > s.y;
  s.leaves = s.leaves.filter(l => { if (!near(l, 8, 8)) return true; s.got++; s.events.push('leaf'); return false; });
  for (const c of s.ice) {
    const x = c.x + c.v * dt, front = c.v > 0 ? x + 8 : x;
    if (isWall(tileAt(s, front, c.y + 4)) || tileAt(s, front, c.y + 9) === '.') c.v = -c.v; else c.x = x;
    if (near({ x: c.x + 1, y: c.y + 2 }, 6, 6)) { kettleHurt(s, false); if (s.dead) return; }
  }
  for (const c of s.candles) if (!c.lit && near(c, 8, 8)) { c.lit = true; s.home = [c.x, 80 - KH]; s.events.push('candle'); }
  s.puffs = s.puffs.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; return (p.t -= dt) > 0; });
  if (near({ x: s.goal.x, y: 68 }, 12, 12)) { s.won = true; s.events.push('won'); }
}

/* ---------- Drawing ---------- */
const KCOL = { o: '#e07b39', O: '#9c4a22', w: '#ffd9a8', m: '#8fa3ad', k: '#231815', c: '#a8ecf5', C: '#4fb0cc', W: '#ffffff', y: '#ffd23f', r: '#ff5a3c', g: '#7ddc6f', G: '#2f8f4e', p: '#f2ead8', P: '#c9b99a', b: '#b5713c', B: '#6e4122' };
const KART = {
  kettle: ['....mmmm....', '...m....m...', '...oooooo...', '..owwoooo.oo', '.owwooooooo.', '.owookookoo.', '.ooookooko..', '.ooooooooo..', '.OoooooooO..', '..OOOOOOO...'],
  legsA:  ['..mm...mm...', '..mm...mm...'],
  legsB:  ['...mm.mm....', '...m...m....'],
  ice:    ['CCCCCCCC', 'CWWccccC', 'CWkcckcC', 'CckcckcC', 'CccccccC', 'CcckkccC', 'CckcckcC', 'CCCCCCCC'],
  leaf:   ['........', '.....gg.', '...gggg.', '..ggGgg.', '..gGgg..', '..Ggg...', '.G......', '........'],
  box:    ['BBBBBBBB', 'BbbbbbbB', 'BbBbbBbB', 'BbbBBbbB', 'BbbBBbbB', 'BbBbbBbB', 'BbbbbbbB', 'BBBBBBBB'],
  candle: ['........', '........', '...mm...', '...pp...', '...pp...', '...pp...', '...pp...', '..mmmm..'],
  lit:    ['...yy...', '...ry...', '...rr...', '...pp...', '...pp...', '...pp...', '...pp...', '..mmmm..'],
  cup:    ['...m...m....', '..m...m.....', '...m...m....', '............', '.ppppppppp..', '.pbbbbbbbppp', '.ppppppppp.p', '.ppprprppppp', '.pppprppp...', '..ppppppp...', '...PPPPP....', '.PPPPPPPPP..'],
  flame:  ['..r..', '.rr..', '.ryr.', 'ryyr.', '.rr..']
};
function kart(x, name, px, py, flip) {
  const art = KART[name], w = art[0].length; px = Math.round(px); py = Math.round(py);
  art.forEach((row, r) => { for (let c = 0; c < w; c++) if (row[c] !== '.') { x.fillStyle = KCOL[row[c]]; x.fillRect(px + (flip ? w - 1 - c : c), py + r, 1, 1); } });
}
function drawKettle(x, s) {
  const cam = Math.round(Math.max(0, Math.min(s.w * 8 - 120, s.x - 39)));
  x.fillStyle = '#1f2547'; x.fillRect(0, 0, 120, 88);
  // Far wall: windows and hanging spoons, scrolling at half speed
  for (let i = Math.floor(cam / 2 / 60); i * 60 - cam / 2 < 120; i++) {
    const p = Math.round(i * 60 - cam / 2);
    x.fillStyle = '#39437a'; x.fillRect(p + 6, 34, 22, 24); x.fillStyle = '#0f1430'; x.fillRect(p + 8, 36, 8, 20); x.fillRect(p + 18, 36, 8, 20);
    x.fillStyle = '#f4f1c9'; x.fillRect(p + 20, 39, 4, 4);
    x.fillStyle = '#39437a'; x.fillRect(p + 44, 0, 1, 14); x.fillRect(p + 43, 14, 3, 5);
  }
  for (let ty = 0; ty < 11; ty++) for (let tx = cam >> 3; tx <= (cam + 120) >> 3; tx++) {
    const t = tx < s.w ? s.tiles[ty][tx] : '#', px = tx * 8 - cam, py = ty * 8;
    if (t === '#') { x.fillStyle = '#f2ead8'; x.fillRect(px, py, 8, 2); x.fillStyle = (tx & 1) ? '#3f8f86' : '#357a73'; x.fillRect(px, py + 2, 8, 6); }
    else if (t === '=') { x.fillStyle = '#d18b4f'; x.fillRect(px, py, 8, 2); x.fillStyle = '#8a5229'; x.fillRect(px, py + 2, 8, 2); }
    else if (t === 'x') kart(x, 'box', px, py);
    else if (ty === 10) { x.fillStyle = '#2a6fb5'; x.fillRect(px, py + 3, 8, 5); x.fillStyle = '#8fd0f0'; x.fillRect(px + (Math.floor(s.t * 4) + tx) % 2 * 4, py + 3, 4, 1); }
  }
  const bob = Math.round(Math.sin(s.t * 4));
  s.leaves.forEach(l => kart(x, 'leaf', l.x - cam, l.y + bob));
  s.candles.forEach(c => kart(x, c.lit ? 'lit' : 'candle', c.x - cam, c.y));
  s.ice.forEach(c => kart(x, 'ice', c.x - cam, c.y));
  kart(x, 'cup', s.goal.x - cam, 68);
  if (s.safe <= 0 || Math.floor(s.t * 12) % 2) {
    const px = Math.round(s.x) - cam - 1, py = Math.round(s.y) - 1, left = s.face < 0;
    kart(x, 'kettle', px, py, left);
    kart(x, !s.ground || Math.abs(s.vx) > 5 && Math.floor(s.t * 9) % 2 ? 'legsB' : 'legsA', px, py + 10, left);
  }
  x.fillStyle = '#eef6fa'; s.puffs.forEach(p => { const r = p.t > .3 ? 3 : 2; x.fillRect(Math.round(p.x) - cam, Math.round(p.y), r, r); });
  for (let i = 0; i < s.flames; i++) kart(x, 'flame', 2 + i * 6, 2);
}

/* ---------- Mode ---------- */
MODES.kettle = function () {
  const GO = 0, JUMP = 5, BACK = 10, DOUBLE = 280; // ms between two presses that still counts as a double press
  const cells = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) cells.push({ key: r * 5 + c + 1, x: c * 96, y: r * 96 });
  const art = document.createElement('canvas'); art.width = 120; art.height = 88;
  const view = document.createElement('canvas'); view.width = 360; view.height = 264;
  const ax = art.getContext('2d', { willReadFrequently: true }), vx = view.getContext('2d', { willReadFrequently: true });
  vx.imageSmoothingEnabled = false;

  let level = 0, score = 0, s = kettleLevel(0), card = null, act = false, lastUp = -1e9, last = performance.now(), best = store.get('kettle', 0), shown = '';
  const held = new Set();
  const say4 = (word, secs, then) => { card = { word, until: performance.now() + secs * 1000, then }; held.clear(); act = false; };
  const load = n => { level = n; s = kettleLevel(n); say4('LV ' + (n + 1), 1.1); };
  const SFX = { jump: () => beep(420, .09), burst: () => beep(170, .22, 'sawtooth', .04), leaf: () => beep(980, .06), melt: () => beep(1300, .12, 'triangle'), hurt: () => beep(110, .3), candle: () => tune([520, 780]), won: () => tune([520, 660, 780, 1040]) };

  show('Kettle Run', '', 'Top key: hold to go forward, double press to jump. Middle key: jump, and again in the air for a steam burst that melts ice cubes. Bottom key: back. Reach the teacup.');
  sprite(GO, 'up', '#23483c', 1); sprite(JUMP, 'up', '#a5461c'); sprite(BACK, 'up', '#23483c', 3);
  cells.forEach(c => wanted[c.key] = null); // these keys are painted by the video stream
  load(0);

  let sent = 0, fps = 0;
  every(() => { fps = sent; sent = 0; }, 1000);
  const render = () => {
    drawKettle(ax, s); vx.drawImage(art, 0, 0, 360, 264);
    if (card) {
      vx.fillStyle = 'rgba(15,20,48,.72)'; vx.fillRect(0, 0, 360, 264);
      vx.font = '700 58px Menlo,Consolas,monospace'; vx.textAlign = 'center'; vx.textBaseline = 'middle'; vx.fillStyle = '#ffd23f';
      [...card.word].forEach((ch, i) => vx.fillText(ch, i * 96 + 36, 96 + 39));
    }
    cells.forEach(c => faces[c.key].firstChild.getContext('2d').drawImage(view, c.x, c.y, SIZE, SIZE, 0, 0, SIZE, SIZE));
    if (deck.stream(view, cells)) sent++;
    const title = 'Kettle Run' + (deck.dev && fps ? ` (${fps} fps)` : ''), line = `Level ${level + 1}, ${score + s.got} pts`;
    if (title + line !== shown) { shown = title + line; show(title, line); }
  };
  every(() => {
    const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
    if (card) { if (now > card.until) { const t = card.then; card = null; if (t) t(); } return render(); }
    const n = Math.max(1, Math.ceil(dt / .017));
    for (let i = 0; i < n; i++) { kettleStep(s, { right: held.has(GO), left: held.has(BACK), act }, dt / n); act = false; }
    s.events.splice(0).forEach(e => SFX[e]());
    if (s.dead) { const again = level; say4('OOPS', 1.4, () => load(again)); }
    else if (s.won) {
      score += s.got + s.flames * 5; s.got = 0;
      if (level + 1 < KETTLE_LEVELS.length) say4('TEA!', 1.4, () => load(level + 1));
      else {
        if (score > best) { best = score; store.set('kettle', best); }
        $('hint').textContent = `All three cups filled with ${score} points. Best: ${best}.`;
        say4('YUM!', 3.5, () => { score = 0; load(0); });
      }
    }
    render();
  }, 16);

  return {
    keys: { ArrowRight: GO, ArrowUp: JUMP, ArrowLeft: BACK },
    home: [JUMP, BACK], // the top-left key is busy here, so hold these two to leave
    down(i) {
      if (card) return;
      held.add(i);
      if (i === JUMP || i === GO && performance.now() - lastUp < DOUBLE) act = true;
    },
    up(i) { held.delete(i); if (i === GO) lastUp = performance.now(); }
  };
};

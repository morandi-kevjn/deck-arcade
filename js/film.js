'use strict';
/* Plays a short film on all 15 keys.
   The picture is 152x88 art pixels. A key shows 24x24 of them and 8 are hidden behind each gap. */
const FILM_W = 152, FILM_H = 88;
let filmScale = 1; // raise it to record sharper videos; the deck itself needs 1
const rnd = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const ease = (t, a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const box = (x, col, a, b, w, h) => { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
// Draws pixel art n times larger. tint paints the whole shape in one colour (a silhouette).
function bigArt(x, rows, colours, px, py, n, tint, flip) {
  px = Math.round(px); py = Math.round(py);
  rows.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (row[c] !== '.') { x.fillStyle = tint || colours[row[c]]; x.fillRect(px + (flip ? row.length - 1 - c : c) * n, py + r * n, n, n); } });
}
// Writes one word on one key
function keyWord(v, key, word, colour, grow = 1) {
  const size = [0, 46, 44, 36, 27, 22, 18][Math.min(6, word.length)] * grow;
  v.font = `700 ${size}px Menlo,Consolas,"DejaVu Sans Mono",monospace`; v.textAlign = 'center'; v.textBaseline = 'middle';
  v.lineWidth = 8; v.lineJoin = 'round'; v.strokeStyle = '#1b1030'; v.fillStyle = colour;
  const cx = key % 5 * 96 + 36, cy = (key / 5 | 0) * 96 + 38;
  v.strokeText(word, cx, cy); v.fillText(word, cx, cy);
}
/* length  seconds
   paint   (x, t) draws the picture in art pixels
   words   (v, t) optional, writes on keys
   cues    [[seconds, function]] sounds and page text
   next    mode to open at the end, or when a key is pressed
   hold    true: stay on the last scene until a key is pressed */
function film({ length, paint, words, cues = [], next, hold }) {
  const S = filmScale, art = document.createElement('canvas'), view = document.createElement('canvas');
  art.width = FILM_W; art.height = FILM_H; view.width = FILM_W * 3 * S; view.height = FILM_H * 3 * S;
  const x = art.getContext('2d', { willReadFrequently: true }), v = view.getContext('2d', { willReadFrequently: true });
  const cells = Array.from({ length: N }, (_, key) => ({ key, x: key % 5 * 96, y: (key / 5 | 0) * 96 }));
  cells.forEach(c => wanted[c.key] = null);
  const t0 = performance.now(), todo = [...cues];
  const frame = () => {
    const t = (performance.now() - t0) / 1000;
    if (t >= length && !hold) return go(next);
    while (todo.length && t >= todo[0][0]) todo.shift()[1]();
    paint(x, t);
    v.setTransform(1, 0, 0, 1, 0, 0); v.imageSmoothingEnabled = false; v.drawImage(art, 0, 0, view.width, view.height);
    if (words) { v.setTransform(S, 0, 0, S, 0, 0); words(v, t); }
    cells.forEach(c => faces[c.key].firstChild.getContext('2d').drawImage(view, c.x * S, c.y * S, SIZE * S, SIZE * S, 0, 0, SIZE, SIZE));
    if (S === 1) deck.stream(view, cells);
  };
  frame(); every(frame, 33);
  return { down() { if (performance.now() - t0 > 500) go(next); } };
}

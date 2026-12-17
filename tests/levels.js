// Plays every Kettle Run level with a simple search bot. Run: node tests/levels.js
const fs = require('fs'),
  vm = require('vm');
const src =
  fs.readFileSync(require('path').join(__dirname, '../js/games/kettle.js'), 'utf8') +
  ';globalThis.A={kettleLevel,kettleStep,KETTLE_LEVELS,CHUNKS,KART}';
const c = { MODES: {}, console };
vm.createContext(c);
vm.runInContext(src, c);
const { kettleLevel, kettleStep, KETTLE_LEVELS, CHUNKS, KART } = c.A;
for (const [k, v] of Object.entries(CHUNKS))
  v.forEach((r, i) => {
    if (r.length !== 16) {
      console.log(`Chunk "${k}", row ${i + 1}: ${r.length} tiles, expected 16`);
      process.exitCode = 1;
    }
  });
for (const [k, v] of Object.entries(KART))
  if (new Set(v.map((r) => r.length)).size > 1) {
    console.log(`Uneven art rows: ${k}`);
    process.exitCode = 1;
  }
let seed = 1;
const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clone = (s) => ({
  ...s,
  leaves: s.leaves,
  ice: s.ice.map((o) => ({ ...o })),
  candles: s.candles.map((o) => ({ ...o })),
  puffs: [],
  events: [],
});
// doubles=true: only what the top key alone can do (forward + double-press jump)
for (const one of [false, true])
  for (let L = 0; L < KETTLE_LEVELS.length; L++) {
    let beam = [{ s: kettleLevel(L) }],
      win = null;
    for (let g = 0; g < 400 && !win; g++) {
      let next = [];
      for (const b of beam)
        for (let k = 0; k < 8; k++) {
          const s = clone(b.s),
            len = 6 + ((R() * 14) | 0),
            r = R() < 0.85,
            l = !one && !r && R() < 0.4,
            a = R() < 0.4,
            a2 = R() < 0.2 ? 4 + ((R() * 14) | 0) : -1;
          for (let f = 0; f < len && !s.dead && !s.won; f++)
            kettleStep(s, { right: r, left: l, act: (a && f == 0) || f == a2 }, 1 / 60);
          if (s.flames < 3) continue;
          if (s.won) {
            win = s;
            break;
          }
          next.push({ s });
        }
      const seen = new Set();
      beam = next
        .sort((p, q) => q.s.x - p.s.x)
        .filter((b) => {
          const k = ((b.s.x / 6) | 0) + ',' + ((b.s.y / 6) | 0);
          if (seen.has(k)) return 0;
          seen.add(k);
          return 1;
        })
        .slice(0, 60);
    }
    if (!win) process.exitCode = 1;
    console.log(
      'level',
      L + 1,
      one ? 'top key only' : 'all keys',
      win ? 'won without damage in ' + win.t.toFixed(0) + 's' : 'STUCK at tile ' + (beam[0] && beam[0].s.x / 8),
    );
  }

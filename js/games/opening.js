'use strict';
/* The Kettle Run opening: nine seconds of anime-style drama about boiling water. */
const heroKettle = (x, px, py, n, legs = 'legsA', tint) => { bigArt(x, KART.kettle, KCOL, px, py, n, tint); bigArt(x, KART[legs], KCOL, px, py + 10 * n, n, tint); };
function rays(x, cx, cy, count, spin, colour, inner = 0) {
  x.fillStyle = colour;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + spin, w = Math.PI / count / 2;
    x.beginPath(); x.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    x.lineTo(cx + Math.cos(a - w) * 120, cy + Math.sin(a - w) * 120); x.lineTo(cx + Math.cos(a + w) * 120, cy + Math.sin(a + w) * 120); x.fill();
  }
}
function paintOpening(x, t) {
  const beat = Math.floor(t * 14), shake = n => (rnd(beat + n) - .5) * 2;
  if (t < 1.7) { // The stove lights up under a dark shape
    const heat = ease(t, .4, 1.5);
    box(x, '#0b0f26', 0, 0, 152, 88);
    box(x, `rgba(70,120,230,${heat * .6})`, 24, 34, 104, 54); box(x, `rgba(70,120,230,${heat * .6})`, 40, 14, 72, 74);
    heroKettle(x, 52 + shake(1) * heat, 24 + shake(2) * heat, 4, 'legsA', '#080a1c');
    for (let i = 0; i < 14; i++) { const h = heat * (8 + rnd(beat + i * 7) * 12); box(x, '#3f7bea', 42 + i * 5, 88 - h, 4, h); box(x, '#bfe6ff', 43 + i * 5, 88 - h * .5, 2, h * .5); }
  } else if (t < 3.1) { // Close-up: the eyes open
    const open = ease(t, 1.95, 2.25) * 20;
    box(x, '#e07b39', 0, 0, 152, 88); box(x, '#f2a15e', 0, 33, 152, 4);
    box(x, '#0b0f26', 0, 0, 152, 28); box(x, '#0b0f26', 0, 60, 152, 28);
    for (const ex of [44, 108]) {
      box(x, '#231815', ex - 8, 44 - Math.max(1, open / 2), 16, Math.max(2, open));
      if (open > 12) { box(x, '#fff', ex - 5, 37, 5, 6); box(x, '#ffb36b', ex + 1, 48, 4, 3); }
      const inward = ex < 76 ? 1 : -1; for (let i = 0; i < 10; i++) box(x, '#7a3516', ex + inward * (i * 2 - 10) - 1, 31 + i * .5, 3, 3);
    }
    const g = (t - 2.45) * 420; if (g > -20) for (let i = 0; i < 28; i++) box(x, 'rgba(255,255,255,.75)', g - i * .6, 30 + i, 9, 1);
  } else if (t < 4.6) { // Full boil
    box(x, beat % 2 ? '#ff5a3c' : '#ff7a3c', 0, 0, 152, 88); rays(x, 76, 48, 22, beat * .37, '#ffd23f', 26);
    heroKettle(x, 52 + shake(1) * 2, 24 + shake(2) * 2, 4);
    const s = t - 3.1; for (let i = 0; i < 12; i++) { const u = (s * 1.6 + i / 12) % 1, r = 4 + u * 12; box(x, '#fff', 106 + u * 46 - r / 2 + shake(i), 36 - u * 34 - r / 2 + (i % 3) * 4, r, r); }
  } else if (t < 6.4) { // The run, straight through the ice
    const s = t - 4.6;
    box(x, '#1f2547', 0, 0, 152, 88);
    for (let i = 0; i < 22; i++) { const w = 20 + rnd(i) * 40, px = 170 - ((s * (260 + rnd(i + 50) * 220) + rnd(i + 9) * 230) % 230); box(x, i % 3 ? '#4a5596' : '#f2ead8', px, rnd(i + 30) * 66, w, 1); }
    for (let i = -1; i < 20; i++) { const px = i * 8 - (s * 190) % 16; box(x, i & 1 ? '#3f8f86' : '#357a73', px, 70, 8, 18); } box(x, '#f2ead8', 0, 68, 152, 2);
    for (let i = 0; i < 3; i++) {
      const px = 160 - (s - i * .5) * 190;
      if (px > 92) bigArt(x, KART.ice, KCOL, px, 52, 2);
      else { const u = (92 - px) / 190; if (u < .4) for (let k = 0; k < 9; k++) box(x, k % 2 ? '#a8ecf5' : '#fff', 98 + Math.cos(k * .8 - 2.4) * u * 120, 58 + Math.sin(k * .8 - 2.4) * u * 110, 4, 4); }
    }
    heroKettle(x, 58, 32 + (beat % 2), 3, beat % 2 ? 'legsA' : 'legsB');
    for (let i = 0; i < 5; i++) box(x, '#eef6fa', 50 - i * 9 - (beat % 2) * 3, 46 + rnd(i + beat) * 14, 6 - i * .8, 6 - i * .8);
  } else if (t < 6.55) box(x, '#fff', 0, 0, 152, 88);
  else { // Title
    const s = t - 6.55, hit = s < .95 && s % .14 < .05 ? shake(3) * 2 : 0;
    box(x, '#a5461c', 0, 0, 152, 88); rays(x, 76 + hit, 44, 14, s * .35, '#c9622a');
    box(x, '#ffd23f', 62, 30, 28, 28); box(x, '#1f2547', 64, 32, 24, 24); heroKettle(x, 64, 32 - Math.abs(Math.sin(s * 5)) * 2 + 1, 2);
  }
}
const OPENING_TITLE = [[1, 'KE'], [2, 'TT'], [3, 'LE'], [11, 'R'], [12, 'U'], [13, 'N']];
function openingFilm(next) {
  show('Kettle Run', '', 'Press any key to skip.');
  return film({ length: 9.4, next, paint: paintOpening,
    words(v, t) {
      if (t > 3.5 && t < 4.6) ['T', 'S', 'S', 'S', '!'].forEach((c, i) => { if (t > 3.5 + i * .1) keyWord(v, i, c, '#fff'); });
      OPENING_TITLE.forEach(([key, w], i) => { const s = t - 6.6 - i * .14; if (s > 0) keyWord(v, key, w, i < 3 ? '#fff3dc' : '#ffd23f', 1 + Math.max(0, .14 - s) * 7); });
    },
    cues: [[.4, () => beep(90, .5, 'sawtooth', .03)], [1.95, () => beep(740, .12, 'triangle')], [2.45, () => beep(1480, .25, 'triangle')], [3.1, () => { beep(1200, 1.3, 'triangle', .06); beep(1208, 1.3, 'triangle', .06); }],
      ...[0, 1, 2].map(i => [5 + i * .5, () => beep(1300 - i * 120, .12)]), ...OPENING_TITLE.map((_, i) => [6.6 + i * .14, () => beep(140 + i * 40, .12, 'sawtooth')]), [7.5, () => tune([392, 523, 659, 784], 80)]]
  });
}
MODES.opening = () => openingFilm('menu');
MODES.start = () => openingFilm('kettle');
MENU[1] = { mode: 'opening', label: 'the Kettle Run opening', draw: i => setKey(i, 'menu-opening', x => {
  x.fillStyle = '#a5461c'; x.fillRect(0, 0, SIZE, SIZE); x.save(); x.beginPath(); x.rect(0, 0, SIZE, SIZE); x.clip(); rays(x, 36, 36, 12, 0, '#ffd23f'); x.restore();
  bigArt(x, KART.kettle, KCOL, 12, 14, 4); bigArt(x, KART.legsA, KCOL, 12, 54, 4);
}) };

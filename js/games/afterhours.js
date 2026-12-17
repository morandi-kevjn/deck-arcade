'use strict';
/* After Hours: the secret film. In the menu, press PLAY! and the two empty keys of the bottom row,
   in any order, within three seconds. The menu icons think nobody is watching. */
const PARTY = ['snake', 'mole', 'kettle', 'lamp', 'bomb'], CONGA = ['ice', 'leaf', 'box', 'lit'];
function paintAfterHours(x, t) {
  const dancer = (i, hop, tint) => {
    const px = i * 32, py = 32 - hop;
    if (PARTY[i] === 'kettle') { bigArt(x, KART.kettle, KCOL, px, py, 2, tint); bigArt(x, KART[hop > 2 ? 'legsB' : 'legsA'], KCOL, px, py + 20, 2, tint); }
    else bigArt(x, SPRITES[PARTY[i]], INK, px, py, 2, tint, Math.floor(t) % 2 === 1);
  };
  if (t < 2.6) { // Lights out. Someone is awake.
    box(x, '#0b1110', 0, 0, 152, 88);
    for (let i = 0; i < 5; i++) {
      const open = t > .5 + i * .25 && !(t > 1.9 && t < 2.05), look = t > 1.5 ? (i < 2 ? 2 : i > 2 ? -2 : 0) : 0;
      if (open) for (const e of [5, 14]) { box(x, '#f4f1e6', i * 32 + e, 40, 5, 7); box(x, '#1a1210', i * 32 + e + 1 + look / 2, 42, 3, 4); }
    }
  } else if (t < 10) { // Party
    const s = t - 2.6, beat = Math.floor(s * 2), hues = ['#5b2a86', '#1f6f78', '#a5461c', '#2f5d3a', '#8c2f5a'];
    box(x, '#170f26', 0, 0, 152, 88);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) box(x, hues[(r * 2 + c + beat) % 5], c * 32, r * 32, 24, 24);
    for (let i = 0; i < 5; i++) { const a = Math.sin(s * 1.3 + i * 1.3) * 60; x.fillStyle = 'rgba(255,240,190,.13)'; x.beginPath(); x.moveTo(76, 12); x.lineTo(76 + a - 12, 88); x.lineTo(76 + a + 12, 88); x.fill(); }
    box(x, '#8fa3ad', 75, 0, 2, 4); // mirror ball
    for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) if (Math.hypot(a - 3.5, b - 3.5) < 4.2) box(x, ['#dfe9ee', '#8fa3ad', '#b7c8d1'][(a + b * 2 + Math.floor(s * 5)) % 3], 68 + a * 2, 4 + b * 2, 2, 2);
    for (let i = 0; i < 5; i++) dancer(i, Math.abs(Math.sin(s * Math.PI * 2 + i % 2 * 1.57)) * 5);
    for (let i = 0; i < 7; i++) bigArt(x, KART[CONGA[i % 4]], KCOL, ((s * 26 + i * 28) % 196) - 22, 68 - Math.abs(Math.sin(s * 6.28 + i)) * 3, 2);
  } else { // Somebody switched the light on
    box(x, '#fff3dc', 0, 0, 152, 88);
    for (let i = 0; i < 5; i++) dancer(i, t < 10.15 ? 4 : 0);
    if (t > 10.6) for (let i = 0; i < 5; i++) box(x, '#6cb8e6', i * 32 + 20, 33 + ((t - 10.6) * 6) % 8, 2, 4);
  }
}
MODES.afterhours = function () {
  show('After Hours', '', 'You were not supposed to see this.');
  const bass = [98, 98, 147, 98, 117, 117, 175, 131];
  return film({ length: 13.2, next: 'menu', paint: paintAfterHours,
    words(v, t) {
      if (t > .9 && t < 2.5) keyWord(v, 2, 'SHHH', '#fff3dc');
      if (t > 11) ['ACT', 'NOR', 'MAL'].forEach((w, i) => { if (t > 11 + i * .22) keyWord(v, 11 + i, w, '#ffd23f'); });
    },
    cues: [...Array.from({ length: 29 }, (_, i) => [2.6 + i * .25, () => { beep(bass[i % 8], .18, 'triangle', .09); if (i % 4 === 2) beep(bass[i % 8] * 4, .08, 'square', .02); }]),
      [10, () => beep(60, .25, 'sawtooth')], ...[0, 1, 2].map(i => [11 + i * .22, () => beep(330 - i * 40, .1)])]
  });
};

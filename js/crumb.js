'use strict';
/* Crumb, a jam biscuit who lives behind an empty menu key. Pops up now and then, and talks back when poked.
   Lines are shown one word at a time on the key, so keep words to 8 letters or fewer. */
const CRUMB_LINES = [
  'I am not a snack.',
  'Who took a bite? Rude.',
  'It works on my plate.',
  'Please do not dunk me.',
  'I accept all cookies.',
  'The kettle owes me money.',
  'I am 90% butter. 10% advice.',
  'Have you tried more jam?',
  'Do not trust the mole.',
  'Drink some water. Not near me.',
  'I crumble under pressure.',
  'Five more minutes, then work.'
];
const CRUMB_ART = [
  '...cccc.....', '.ccbbbbc....', '.cbbbbbc.c..', 'cbbkbbkbcbc.', 'cbbkbbkbbbc.', 'cbbbbbbbbbc.',
  'cbbjjbjjbbc.', 'cbbjjjjjbbc.', '.cbbjjjbbc..', '..ccbjbcc...', '...f...f....', '..ff..ff....'];
const CRUMB_COL = { b: '#f0c070', c: '#b5713c', k: '#1a1210', j: '#d6395b', f: '#8a5229' };
const CRUMB_BLINK = { ...CRUMB_COL, k: '#b5713c' };

// Call once when the menu opens. The timers belong to the menu and stop when it closes.
function crumbVisitor(key) {
  let state = 'away', turn = 0, bag = [];
  const at = (ms, fn) => { const mine = turn; later(() => { if (mine === turn) fn(); }, ms); }; // a newer action cancels older ones
  const pose = (drop, blink) => setKey(key, `crumb${drop}${blink ? 'b' : ''}`, x => {
    x.fillStyle = BLACK; x.fillRect(0, 0, SIZE, SIZE);
    x.save(); x.beginPath(); x.rect(0, 0, SIZE, SIZE); x.clip();
    bigArt(x, CRUMB_ART, blink ? CRUMB_BLINK : CRUMB_COL, 8, 6 + drop, 5);
    x.restore();
  });
  const word = w => setKey(key, 'crumb:' + w, x => {
    x.fillStyle = BLACK; x.fillRect(0, 0, SIZE, SIZE);
    x.fillStyle = '#fff3dc'; x.beginPath(); x.roundRect(1, 8, 70, 48, 10); x.fill();
    x.beginPath(); x.moveTo(26, 54); x.lineTo(36, 68); x.lineTo(44, 54); x.fill(); // speech bubble tail
    x.fillStyle = '#3b2350'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `700 ${Math.min(32, Math.floor(62 / (.61 * w.length)))}px Menlo,Consolas,"DejaVu Sans Mono",monospace`; x.fillText(w, 36, 33);
  });
  const visitAfter = ms => { state = 'away'; at(ms, arrive); };
  const leave = () => { turn++; state = 'leaving'; [10, 30, 50, 66].forEach((d, i) => at(i * 45, () => pose(d))); at(200, () => { blank(key); visitAfter(10000 + Math.random() * 15000); }); };
  function arrive() {
    turn++; state = 'here';
    [60, 40, 20, 5, -4, 0].forEach((d, i) => at(i * 45, () => pose(d))); beep(880, .05, 'triangle', .03);
    for (const ms of [1200, 2900, 4600]) { at(ms, () => pose(0, true)); at(ms + 140, () => pose(0)); }
    at(7000, leave);
  }
  visitAfter(4000 + Math.random() * 4000);
  return {
    poke() { // true when Crumb was there to hear it
      if (state !== 'here') return false;
      turn++; state = 'talking';
      if (!bag.length) bag = [...CRUMB_LINES].sort(() => Math.random() - .5);
      const line = bag.pop(), words = line.split(' ');
      show(null, 'Crumb says:', line);
      words.forEach((w, i) => at(i * 480, () => { word(w); beep(500 + Math.random() * 260, .06, 'triangle'); }));
      at(words.length * 480 + 350, () => pose(0)); at(words.length * 480 + 1300, leave);
      return true;
    }
  };
}

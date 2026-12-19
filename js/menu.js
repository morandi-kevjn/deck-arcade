'use strict';
/* Menu. Top row: films and extras. Middle row: games. Bottom row: settings.
   A mode can add itself with MENU[key] = { mode, label, draw(key) }. */
const MENU = {
  5: { mode: 'start', label: 'Kettle Run', draw: i => sprite(i, 'kettle') },
  6: { mode: 'snake', label: 'Snake', draw: i => sprite(i, 'snake') },
  7: { mode: 'whack', label: 'Whack-a-mole', draw: i => sprite(i, 'mole') },
  8: { mode: 'lights', label: 'Lights Out', draw: i => sprite(i, 'lamp') },
  9: { mode: 'breathe', label: 'Breathe', draw: i => sprite(i, 'wave') }
};
MODES.menu = function () {
  const row = (a, b) => Object.keys(MENU).filter(k => k >= a && k <= b).map(k => MENU[k].label).join(', ');
  show('Pick a game', '', `Top row: ${row(1, 4)}. Middle row: ${row(5, 9)}. Bottom row: dimmer, sound, brighter.`);
  const cols = ['#ff5a3c', '#ffd23f', '#63d471', '#6cd4e6', '#f4f1e6'];
  let lit = 0;
  const draw = () => {
    setKey(0, 'play' + lit, x => { // PLAY! on one key, one letter hopping at a time
      x.fillStyle = BLACK; x.fillRect(0, 0, SIZE, SIZE); x.font = '700 22px Menlo,Consolas,"DejaVu Sans Mono",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      [...'PLAY!'].forEach((c, i) => { x.fillStyle = cols[i]; x.fillText(c, 10 + i * 13, i === lit ? 28 : 38); });
      x.fillStyle = cols[lit]; x.fillRect(5 + lit * 13, 52, 10, 4);
    });
    sprite(12, soundOn ? 'sound' : 'mute');
  };
  for (const k in MENU) MENU[k].draw(+k);
  sprite(10, 'dim'); sprite(14, 'bright');
  draw(); every(() => { lit = (lit + 1) % 5; draw(); }, 350);
  const light = d => { brightness = Math.max(10, Math.min(100, brightness + d)); store.set('bright', brightness); deck.brightness(brightness); show(null, brightness + '%'); };
  const crumb = crumbVisitor(13);
  const SECRET = [0, 11, 13], tapped = {}; // all three within three seconds, in any order
  return { down(i) {
    if (SECRET.includes(i)) {
      const now = performance.now(); tapped[i] = now;
      const n = SECRET.filter(k => now - tapped[k] < 3000).length;
      const heard = i === 13 && crumb.poke();
      if (n === 3) go('afterhours');
      else if (!heard) beep(330 + n * 110, .08, 'triangle');
      return;
    }
    if (MENU[i]) go(MENU[i].mode);
    else if (i === 12) { soundOn = !soundOn; store.set('sound', +soundOn); draw(); beep(660); }
    else if (i === 10) light(-15); else if (i === 14) light(15);
  } };
};

'use strict';
MODES.menu = function () {
  show('Pick a game', '', 'Middle row, left to right: Kettle Run, Snake, Whack-a-mole, Lights Out, Breathe. Bottom row: dimmer, sound, brighter.');
  const word = 'PLAY!', cols = ['#ff5a3c', '#ffd23f', '#63d471', '#6cd4e6', '#f4f1e6'];
  let lit = 0;
  const draw = () => {
    [...word].forEach((c, i) => i === lit ? text(i, c, BLACK, cols[i]) : text(i, c, cols[i]));
    sprite(5, 'kettle'); sprite(6, 'snake'); sprite(7, 'mole'); sprite(8, 'lamp'); sprite(9, 'wave'); sprite(12, soundOn ? 'sound' : 'mute');
    sprite(10, 'dim'); sprite(14, 'bright');
  };
  draw(); every(() => { lit = (lit + 1) % 5; draw(); }, 600);
  const light = d => { brightness = Math.max(10, Math.min(100, brightness + d)); store.set('bright', brightness); deck.brightness(brightness); show(null, brightness + '%'); };
  return { down(i) {
    const game = { 5: 'kettle', 6: 'snake', 7: 'whack', 8: 'lights', 9: 'breathe' }[i];
    if (game) go(game);
    else if (i === 12) { soundOn = !soundOn; store.set('sound', +soundOn); draw(); beep(660); }
    else if (i === 10) light(-15); else if (i === 14) light(15);
  } };
};

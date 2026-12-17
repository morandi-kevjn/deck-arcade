'use strict';
/* ---------- Keys: one drawing goes to the screen and the hardware ---------- */
const wanted = Array(N).fill(null), faces = [];
for (let i = 0; i < N; i++) {
  const b = document.createElement('button'), c = document.createElement('canvas');
  c.width = c.height = SIZE; b.append(c); $('deck').append(b); faces.push(b);
  b.setAttribute('aria-label', 'Key ' + (i + 1));
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); press(i); };
  b.onpointerup = b.onpointercancel = () => release(i);
  b.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); press(i); } };
  b.onkeyup = e => { if (e.key === 'Enter' || e.key === ' ') release(i); };
}
function setKey(i, sig, draw) {
  if (wanted[i] && wanted[i].sig === sig) return;
  wanted[i] = { sig, draw };
  draw(faces[i].firstChild.getContext('2d'));
  deck.pump();
}
const SPRITES = {
  kettle:['....mmmm....','...m....m...','...oooooo...','..owwoooo.oo','.owwooooooo.','.owookookoo.','.ooookooko..','.ooooooooo..','.OoooooooO..','..OOOOOOO...','..mm...mm...','............'],
  snake: ['............','.gggggggg...','.gggggggg...','.......gg...','.......gg...','.gggggggg...','.gggggggg...','.gg.........','.gg.........','.gggggg..r..','.gggwgg.rrr.','.........r..'],
  mole:  ['............','...bbbbbb...','..bbbbbbbb..','.bbkbbbbkbb.','.bbkbbbbkbb.','.bbbbppbbbb.','.bbbbppbbbb.','.bbbwwwwbbb.','.bbbbwwbbbb.','dddddddddddd','dddddddddddd','............'],
  bomb:  ['.......yy...','......k.r...','.....k......','...rrrrr....','..rrrrrrr...','.rrwwrrrrr..','.rrwrrrrrr..','.rrrrrrrrr..','.rrrrrrrrr..','..rrrrrrr...','...rrrrr....','............'],
  lamp:  ['....yyyy....','...yyyyyy...','..yywyyyyy..','..ywyyyyyy..','..yyyyyyyy..','..yyyyyyyy..','...yyyyyy...','....yyyy....','....ssss....','....ssss....','.....ss.....','............'],
  wave:  ['............','............','..cc....cc..','.c..c..c..c.','c....cc....c','............','..cc....cc..','.c..c..c..c.','c....cc....c','............','............','............'],
  sound: ['............','.....w......','....ww...w..','..wwww.w..w.','..wwww..w.w.','..wwww..w.w.','..wwww..w.w.','..wwww.w..w.','....ww...w..','.....w......','............','............'],
  mute:  ['............','.....s......','....ss......','..ssss.r..r.','..ssss.r..r.','..ssss..rr..','..ssss..rr..','..ssss.r..r.','....ss.r..r.','.....s......','............','............'],
  dim:   ['............','............','............','.....ss.....','....ssss....','....ssss....','....ssss....','....ssss....','.....ss.....','............','............','............'],
  bright:['.....yy.....','.y...yy...y.','............','....yyyy....','...yyyyyy...','yy.yyyyyy.yy','yy.yyyyyy.yy','...yyyyyy...','....yyyy....','............','.y...yy...y.','.....yy.....'],
  up:    ['............','............','.....ww.....','....wwww....','...wwwwww...','..wwwwwwww..','.wwwwwwwwww.','....wwww....','....wwww....','....wwww....','............','............'],
  again: ['............','...wwwww.w..','..ww...www..','.ww....www..','.w....wwww..','.w..........','.w........w.','.ww......ww.','..ww....ww..','...wwwwww...','............','............'],
  pause: ['............','............','..www..www..','..www..www..','..www..www..','..www..www..','..www..www..','..www..www..','..www..www..','..www..www..','............','............']
};
const INK = { g:'#63d471', r:'#ff5a3c', b:'#a8734a', k:'#1a1210', p:'#ff9d9d', w:'#f4f1e6', d:'#5b3a24', y:'#ffd23f', s:'#7f8b88', c:'#6cd4e6', o: '#e07b39', O: '#9c4a22', m: '#8fa3ad' };
const BLACK = '#0b1110';
const blank = (i, col = BLACK) => setKey(i, 'c' + col, x => { x.fillStyle = col; x.fillRect(0, 0, SIZE, SIZE); });
function sprite(i, name, bg = BLACK, turn = 0) {
  setKey(i, ['s', name, bg, turn].join(), x => {
    x.save();
    x.fillStyle = bg; x.fillRect(0, 0, SIZE, SIZE);
    x.translate(36, 36); x.rotate(turn * Math.PI / 2); x.translate(-36, -36);
    SPRITES[name].forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch !== '.') { x.fillStyle = INK[ch]; x.fillRect(6 + c * 5, 6 + r * 5, 5, 5); }
    }));
    x.restore();
  });
}
function text(i, t, fg = '#f4f1e6', bg = BLACK) {
  t = String(t);
  setKey(i, ['t', t, fg, bg].join('|'), x => {
    x.fillStyle = bg; x.fillRect(0, 0, SIZE, SIZE);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `700 ${t.length < 2 ? 54 : t.length < 3 ? 44 : t.length < 4 ? 32 : 22}px Menlo,Consolas,monospace`;
    x.fillText(t, 36, 39);
  });
}
const number = (n, at, fg, bg) => String(n).padStart(3, ' ').split('').forEach((d, j) => d === ' ' ? blank(at + j, bg) : text(at + j, d, fg, bg));

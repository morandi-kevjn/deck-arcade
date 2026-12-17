'use strict';
const music = new Audio(); music.loop = true;
$('file').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  if (music.src) URL.revokeObjectURL(music.src);
  music.src = URL.createObjectURL(f); $('track').textContent = f.name;
  if (mode.name === 'breathe') music.play().catch(() => $('track').textContent = 'That file could not be played.');
};
addEventListener('pointerdown', () => { if ($('track').textContent.startsWith('Click')) $('track').textContent = ''; });



async function use(dev) {
  try { await deck.open(dev); $('connect').hidden = true; say('Stream Deck connected'); }
  catch (e) {
    console.warn(e);
    say('The deck is busy. Quit the Elgato app from the menu bar, then press Connect again.');
  }
}
const ours = d => d.vendorId === VENDOR && PRODUCTS.includes(d.productId);
if ('hid' in navigator) {
  say('');
  $('connect').onclick = async () => {
    try {
      const [d] = await navigator.hid.requestDevice({ filters: PRODUCTS.map(productId => ({ vendorId: VENDOR, productId })) });
      d ? await use(d) : say('No deck selected.');
    } catch (e) { console.warn(e); say('The browser blocked USB access. Open this page in Chrome or Edge.'); }
  };
  navigator.hid.getDevices().then(l => { const d = l.find(ours); if (d) use(d); });
  navigator.hid.addEventListener('connect', e => { if (ours(e.device)) use(e.device); });
  navigator.hid.addEventListener('disconnect', e => { if (e.device === deck.dev) deck.lost(); });
  addEventListener('pagehide', () => deck.reset());
} else {
  $('connect').hidden = true;
  say('This browser has no WebHID. Use Chrome or Edge for the real deck; the on-screen keys still work.');
}


// index.html#kettle and so on open one mode directly
const wish = location.hash.slice(1);
go(Object.hasOwn(MODES, wish) ? wish : 'menu');

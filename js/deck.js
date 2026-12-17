'use strict';
const $ = id => document.getElementById(id);
const COLS = 5, ROWS = 3, N = 15, SIZE = 72;

/* ---------- Stream Deck over WebHID (15-key, JPEG models) ---------- */
const VENDOR = 0x0fd9;
const PRODUCTS = [0x006d, 0x0080, 0x00a5, 0x00b9, 0x00e4]; // V2, MK.2, MK.2 scissor keys, 15-key module
const deck = {
  dev: null, sent: Array(N).fill(null), keys: Array(N).fill(false), cache: new Map(), pumping: false,

  async open(dev) {
    if (this.dev) return;
    if (!dev.opened) await dev.open();
    this.dev = dev;
    this.sent.fill(null); this.keys.fill(false);
    dev.oninputreport = e => {
      if (e.reportId !== 1 || e.data.getUint8(0) !== 0) return;
      for (let i = 0; i < N; i++) {
        const down = !!e.data.getUint8(3 + i);
        if (down !== this.keys[i]) { this.keys[i] = down; down ? press(i) : release(i); }
      }
    };
    await this.brightness(brightness);
    this.pump();
  },
  feature(...bytes) {
    const b = new Uint8Array(31); b.set(bytes);
    return this.dev ? this.dev.sendFeatureReport(3, b).catch(() => {}) : Promise.resolve();
  },
  brightness(p) { return this.feature(0x08, p); },
  reset() { return this.feature(0x02); },

  async jpeg(k) {
    if (this.cache.has(k.sig)) return this.cache.get(k.sig);
    // The panel is mounted upside down, so key images go out rotated by 180 degrees.
    const c = document.createElement('canvas'); c.width = c.height = SIZE;
    const x = c.getContext('2d');
    x.translate(SIZE, SIZE); x.rotate(Math.PI); k.draw(x);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92));
    const data = new Uint8Array(await blob.arrayBuffer());
    if (this.cache.size > 400) this.cache.clear();
    this.cache.set(k.sig, data);
    return data;
  },
  async send(i, img) { // one JPEG, split over 1024-byte USB reports
    for (let page = 0, off = 0; off < img.length; page++, off += 1016) {
      const part = img.subarray(off, off + 1016), b = new Uint8Array(1023);
      b.set([0x07, i, off + 1016 >= img.length ? 1 : 0, part.length & 255, part.length >> 8, page & 255, page >> 8]);
      b.set(part, 7);
      await this.dev.sendReport(2, b);
    }
  },

  /* Video: sends a whole frame cut into keys. cells = [{key, x, y}] in canvas pixels.
     Returns false when the previous frame is still on the wire, so the frame rate
     settles at whatever the USB link can carry. Keys that did not change are skipped. */
  stream(canvas, cells) {
    if (!this.dev || this.pumping) return false;
    this.pumping = true;
    const src = canvas.getContext('2d'), jobs = [];
    for (const c of cells) {
      const px = new Uint32Array(src.getImageData(c.x, c.y, SIZE, SIZE).data.buffer);
      let h = 2166136261; for (let i = 0; i < px.length; i++) h = Math.imul(h ^ px[i], 16777619);
      if (this.sent[c.key] === 'v' + h) continue;
      const x = this.tile.getContext('2d');
      x.setTransform(-1, 0, 0, -1, SIZE, SIZE); x.drawImage(canvas, c.x, c.y, SIZE, SIZE, 0, 0, SIZE, SIZE);
      const raw = atob(this.tile.toDataURL('image/jpeg', .8).split(',')[1]); // synchronous, so all keys show the same instant
      jobs.push([c.key, 'v' + h, Uint8Array.from(raw, ch => ch.charCodeAt(0))]);
    }
    (async () => {
      try { for (const [key, sig, img] of jobs) { if (!this.dev) break; await this.send(key, img); this.sent[key] = sig; } }
      catch (err) { console.warn('Deck write failed', err); this.pumping = false; return this.lost(); }
      this.pumping = false; this.pump(); // let ordinary keys catch up
    })();
    return true;
  },

  async pump() { // only changed keys are sent; a stale frame is skipped, never queued
    if (this.pumping || !this.dev) return;
    this.pumping = true;
    try {
      for (let dirty = true; dirty && this.dev;) {
        dirty = false;
        for (let i = 0; i < N && this.dev; i++) {
          const k = wanted[i];
          if (!k || this.sent[i] === k.sig) continue;
          const img = await this.jpeg(k);
          await this.send(i, img);
          this.sent[i] = k.sig; dirty = true;
        }
      }
    } catch (err) { console.warn('Deck write failed', err); this.lost(); }
    this.pumping = false;
  },
  lost() {
    if (!this.dev) return;
    const d = this.dev; this.dev = null; d.oninputreport = null; d.close().catch(() => {});
    this.keys.forEach((k, i) => { if (k) { this.keys[i] = false; release(i); } });
    say('Deck disconnected. Plug it back in, or press Connect.'); $('connect').hidden = false;
  }
};
deck.tile = document.createElement('canvas'); deck.tile.width = deck.tile.height = SIZE;
deck.tile.getContext('2d', { willReadFrequently: true });
const say = t => $('status').textContent = t;

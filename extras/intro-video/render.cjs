// Render the full-quality Jellyfin intro to PNG frames (deterministic: every animation is paused and stepped)
// plus its soundtrack via OfflineAudioContext.
const { chromium } = require('playwright');
const fs = require('fs');
const FPS = +(process.env.FPS || 60);
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + require('path').join(__dirname, 'intro.html'));
  const info = await p.evaluate(() => {
    const { el, k, T } = buildIntro();
    el.classList.add('go');
    getComputedStyle(el).opacity; // flush so the CSS animations exist
    const EXIT = T.floor;          // when the real intro starts its exit
    const D = T.dive;
    // the exit, as in popToPill: logo and name pop toward you; bloom and rays fade; the black stays
    const pop = (node, delay) => node.animate([
      { transform: 'scale(1)', opacity: 1, filter: 'blur(0)', offset: 0 },
      { transform: 'scale(.9)', opacity: 1, filter: 'blur(0)', offset: .22, easing: 'cubic-bezier(.2,.9,.3,1.4)' },
      { transform: 'scale(1.28)', opacity: 1, filter: 'blur(0)', offset: .55, easing: 'cubic-bezier(.4,0,1,1)' },
      { transform: 'scale(1.7)', opacity: 0, filter: 'blur(5px)', offset: 1 },
    ], { duration: D * .62, delay: EXIT + delay, fill: 'both' });
    pop(el.querySelector('.js-jf-logo'), 0);
    pop(el.querySelector('.js-jf-name'), 60);
    el.querySelector('.js-jf-bloom').animate([{ opacity: 1 }, { opacity: 0 }], { duration: D * .4, delay: EXIT, fill: 'forwards', composite: 'replace' });
    el.querySelector('.js-jf-rays').animate([{ opacity: .85 }, { opacity: 0 }], { duration: 300, delay: EXIT, fill: 'forwards' });
    const anims = document.getAnimations();
    anims.forEach((a) => a.pause());
    window.__seek = (t) => { for (const a of anims) a.currentTime = t; };
    return { k, T, EXIT, END: EXIT + D * .62 + 60 + 350, count: anims.length };
  });
  console.log('animations', info.count, 'k', info.k, 'exit at', info.EXIT, 'ms, length', info.END, 'ms');
  fs.mkdirSync(require('path').join(__dirname, 'frames'), { recursive: true });
  const n = Math.ceil(info.END / 1000 * FPS);
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => window.__seek(t), (i * 1000) / FPS);
    await p.screenshot({ path: require('path').join(__dirname, `frames/f${String(i).padStart(4, '0')}.png`) });
    if (i % 60 === 0) process.stdout.write(`frame ${i}/${n}\n`);
  }
  // soundtrack: the same score, rendered offline; the "in" part at the start, the "out" rush at the exit
  const wav = await p.evaluate(async ({ EXIT, END, k, T }) => {
    const sr = 48000, len = Math.ceil((END / 1000) * sr);
    const ac = new OfflineAudioContext(2, len, sr);
    jfScore(ac, 0.02, 'in', k, T);
    jfScore(ac, EXIT / 1000 + 0.02, 'out', k, T);
    const buf = await ac.startRendering();
    // fade the last 0.35 s so the hall tail ends cleanly with the video
    const fade = Math.floor(0.35 * sr);
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    for (let i = 0; i < fade; i++) { const g = i / fade; L[len - 1 - i] *= g; R[len - 1 - i] *= g; }
    let peak = 0; for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    const out = new DataView(new ArrayBuffer(44 + len * 4));
    const w = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); out.setUint32(4, 36 + len * 4, true); w(8, 'WAVE'); w(12, 'fmt ');
    out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true); out.setUint32(24, sr, true);
    out.setUint32(28, sr * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, len * 4, true);
    for (let i = 0; i < len; i++) {
      out.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true);
      out.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true);
    }
    let bin = ''; const u = new Uint8Array(out.buffer); for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode(...u.subarray(i, i + 32768));
    return { b64: btoa(bin), peak };
  }, info);
  fs.writeFileSync(require('path').join(__dirname, 'score.wav'), Buffer.from(wav.b64, 'base64'));
  console.log('audio peak', wav.peak.toFixed(3), 'errors', errs);
  await b.close();
})();

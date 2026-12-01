// Render the full-quality Jellyfin intro to PNG frames (deterministic: every animation is paused and stepped)
// plus its soundtrack via OfflineAudioContext.
const { chromium } = require('playwright');
const fs = require('fs');
const FPS = +(process.env.FPS || 60);
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: +(process.env.W || 1920), height: +(process.env.H || 1080) } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + require('path').join(__dirname, 'scene.html'));
  await p.evaluate(() => document.fonts.ready);
  const info = await p.evaluate(() => {
    const out = setupScene();
    const anims = document.getAnimations();
    anims.forEach((a) => a.pause());
    window.__seek = (t) => { for (const a of anims) a.currentTime = t; };
    return { ...out, count: anims.length };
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

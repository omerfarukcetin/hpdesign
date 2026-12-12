/* Desenler (SVG karo), hazır sahneler (kodla çizilen arka planlar), renk paletleri ve süs şekilleri */
(() => {
  const P = (n, cx, cy, R, r) => { const k = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R; k.push((cx + Math.cos(a) * rr).toFixed(2) + ',' + (cy + Math.sin(a) * rr).toFixed(2)); } return k.join(' '); };
  const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

  // Her desen: size (karo boyu, px @1080), w/h (viewBox), draw(renk)
  const PATTERNS = {
    yildiz: { name: 'Sekiz köşe', w: 100, h: 100, draw: c => {
      const s = `fill="none" stroke="${c}" stroke-width="2"`;
      return [[50, 50], [0, 0], [100, 0], [0, 100], [100, 100]].map(([x, y]) => `<polygon ${s} points="${P(8, x, y, 30, 23)}"/>`).join('') +
        `<rect ${s} x="38" y="-12" width="24" height="24" transform="rotate(45 50 0)"/><rect ${s} x="38" y="88" width="24" height="24" transform="rotate(45 50 100)"/><rect ${s} x="-12" y="38" width="24" height="24" transform="rotate(45 0 50)"/><rect ${s} x="88" y="38" width="24" height="24" transform="rotate(45 100 50)"/>`;
    } },
    rozet: { name: 'Gül (daireler)', w: 100, h: 100, draw: c => {
      const s = `fill="none" stroke="${c}" stroke-width="1.6"`;
      return [[0, 0], [100, 0], [0, 100], [100, 100], [50, 50], [50, 0], [0, 50], [100, 50], [50, 100]].map(([x, y]) => `<circle ${s} cx="${x}" cy="${y}" r="35.36"/>`).join('');
    } },
    sekizgen: { name: 'Sekizgen', w: 100, h: 100, draw: c => {
      const s = `fill="none" stroke="${c}" stroke-width="2"`;
      return `<polygon ${s} points="29.3,0 70.7,0 100,29.3 100,70.7 70.7,100 29.3,100 0,70.7 0,29.3"/><polygon ${s} points="50,32 68,50 50,68 32,50"/><circle cx="50" cy="50" r="4" fill="${c}"/>` +
        [[0, 0], [100, 0], [0, 100], [100, 100]].map(([x, y]) => `<polygon ${s} points="${x},${y - 18} ${x + 18},${y} ${x},${y + 18} ${x - 18},${y}"/>`).join('');
    } },
    kafes: { name: 'Kafes', w: 60, h: 60, draw: c => `<path d="M0 0L60 60M60 0L0 60" stroke="${c}" stroke-width="1.5"/><circle cx="30" cy="30" r="3.5" fill="${c}"/><circle cx="0" cy="0" r="3.5" fill="${c}"/><circle cx="60" cy="0" r="3.5" fill="${c}"/><circle cx="0" cy="60" r="3.5" fill="${c}"/><circle cx="60" cy="60" r="3.5" fill="${c}"/>` },
    pul: { name: 'Balık pulu', w: 60, h: 30, draw: c => `<path d="M0 30A30 30 0 0 1 60 30M-30 15A30 30 0 0 1 30 15M30 15A30 30 0 0 1 90 15M0 0A30 30 0 0 1 60 0" fill="none" stroke="${c}" stroke-width="1.5"/>` },
    kemer: { name: 'Kemerler', w: 80, h: 120, draw: c => `<path d="M10 120V60C10 35 28 18 40 8C52 18 70 35 70 60V120" fill="none" stroke="${c}" stroke-width="2"/><path d="M20 120V64C20 46 32 32 40 24C48 32 60 46 60 64V120" fill="none" stroke="${c}" stroke-width="1" opacity=".7"/><polygon points="${P(8, 40, 70, 7, 5.4)}" fill="${c}"/>` },
    noktalar: { name: 'Noktalar', w: 40, h: 40, draw: c => `<circle cx="10" cy="10" r="2.6" fill="${c}"/><circle cx="30" cy="30" r="2.6" fill="${c}"/>` },
    dalga: { name: 'Dalga', w: 100, h: 40, draw: c => `<path d="M0 20C25 0 25 0 50 20S75 40 100 20" fill="none" stroke="${c}" stroke-width="2"/><path d="M0 40C25 20 25 20 50 40S75 60 100 40M0 0C25 -20 25 -20 50 0S75 20 100 0" fill="none" stroke="${c}" stroke-width="2"/>` },
    hilal: { name: 'Hilal ve yıldız', w: 160, h: 160, draw: c => `<path transform="translate(22 20) scale(.36)" d="M50 0A50 50 0 1 0 50 100A62 62 0 0 1 50 0Z" fill="${c}"/><polygon points="${P(5, 128, 40, 7, 3)}" fill="${c}"/><path transform="translate(102 100) scale(.28)" d="M50 0A50 50 0 1 0 50 100A62 62 0 0 1 50 0Z" fill="${c}"/><polygon points="${P(5, 52, 128, 5, 2.2)}" fill="${c}"/><circle cx="90" cy="70" r="1.8" fill="${c}"/><circle cx="20" cy="140" r="1.5" fill="${c}"/>` },
    arabesk: { name: 'Rumi (arabesk)', w: 120, h: 120, draw: c => {
      const leaf = (x, y, r) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0C6 -10 16 -10 20 0C16 10 6 10 0 0Z" fill="${c}"/>`;
      return `<path d="M0 60C20 20 40 20 60 60S100 100 120 60M60 0C100 20 100 40 60 60S20 100 60 120" fill="none" stroke="${c}" stroke-width="2"/>` + leaf(22, 32, -40) + leaf(82, 88, 140) + leaf(88, 30, 40) + leaf(30, 92, 220) + `<circle cx="60" cy="60" r="4" fill="${c}"/>`;
    } },
    cizgi: { name: 'İnce çizgi', w: 24, h: 24, draw: c => `<path d="M-6 6L6 -6M0 24L24 0M18 30L30 18" stroke="${c}" stroke-width="1.2"/>` },
    zellij: { name: 'Zellij', w: 100, h: 100, draw: c => {
      const s = `fill="none" stroke="${c}" stroke-width="1.6"`;
      return `<polygon ${s} points="${P(8, 50, 50, 38, 20)}"/><polygon ${s} points="${P(8, 50, 50, 16, 9)}"/>` + [[0, 0], [100, 0], [0, 100], [100, 100]].map(([x, y]) => `<polygon ${s} points="${P(4, x, y, 18, 8)}"/>`).join('');
    } },
  };
  PATTERNS.svgOf = (id, color) => { const p = PATTERNS[id]; return svg(p.w, p.h, p.draw(color)); };
  PATTERNS.ids = () => Object.keys(PATTERNS).filter(k => typeof PATTERNS[k] === 'object');

  // ---------- Süs yolları ----------
  function mosquePath() {
    const R = (x1, y1, x2, y2) => `M${x1} ${y2}L${x1} ${y1}L${x2} ${y1}L${x2} ${y2}Z`;
    const dome = (cx, cy, r) => `M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z`;
    const minaret = (x, top, w = 22) => R(x - w / 2, top, x + w / 2, 340) + R(x - w / 2 - 7, top + 70, x + w / 2 + 7, top + 78) + R(x - w / 2 - 6, top + 150, x + w / 2 + 6, top + 157) + `M${x - w / 2} ${top}L${x} ${top - 62}L${x + w / 2} ${top}Z`;
    return [
      R(0, 330, 1000, 400),
      R(300, 250, 700, 335), R(375, 228, 625, 252), dome(500, 232, 125), R(497, 70, 503, 112), `M494 92A6 6 0 0 1 506 92A6 6 0 0 1 494 92Z`,
      dome(330, 262, 72), dome(670, 262, 72), R(258, 262, 402, 335), R(598, 262, 742, 335),
      R(175, 290, 300, 335), R(700, 290, 825, 335), dome(225, 292, 42), dome(775, 292, 42),
      minaret(130, 120), minaret(870, 120), minaret(250, 200, 16), minaret(750, 200, 16),
    ].join('');
  }
  const CRESCENT = 'M50 0A50 50 0 1 0 50 100A62 62 0 0 1 50 0Z';
  const LANTERN = 'M50 0L50 30M36 30L64 30L58 44L42 44ZM40 44L60 44L72 70L72 120L60 140L40 140L28 120L28 70ZM44 140L56 140L50 158Z';

  // ---------- Hazır sahneler ----------
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const lin = (ctx, x1, y1, x2, y2, stops) => { const g = ctx.createLinearGradient(x1, y1, x2, y2); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const rad = (ctx, x, y, r, stops) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  function fillAll(ctx, W, H, f) { ctx.fillStyle = f; ctx.fillRect(0, 0, W, H); }
  function stars(ctx, W, H, n, r, maxY = 0.7) { for (let i = 0; i < n; i++) { const s = r() * 1.6 + 0.4; ctx.globalAlpha = 0.3 + r() * 0.7; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r() * W, r() * H * maxY, s * Math.max(1, Math.min(W, H) / 1080), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  function moon(ctx, x, y, size, color = '#f6e7b4', glow = true) {
    if (glow) { ctx.fillStyle = rad(ctx, x, y, size * 2.2, [[0, 'rgba(246,231,180,.35)'], [1, 'rgba(246,231,180,0)']]); ctx.fillRect(x - size * 3, y - size * 3, size * 6, size * 6); }
    ctx.save(); ctx.translate(x - size / 2, y - size / 2); ctx.scale(size / 100, size / 100); ctx.fillStyle = color; ctx.fill(new Path2D(CRESCENT)); ctx.restore();
  }
  function mosque(ctx, W, H, color, scale = 1, yBase = 1) {
    const w = Math.min(W * 0.9, H * 1.4) * scale, s = w / 1000;
    ctx.save(); ctx.translate((W - w) / 2, H * yBase - 400 * s); ctx.scale(s, s); ctx.fillStyle = color; ctx.fill(new Path2D(mosquePath()));
    ctx.restore(); ctx.fillStyle = color; ctx.fillRect(0, H * yBase - 2, W, H);
  }
  function grain(ctx, W, H, r, a = 0.05) {
    const n = Math.round(W * H / 900);
    for (let i = 0; i < n; i++) { ctx.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; ctx.fillRect(r() * W, r() * H, 1.5, 1.5); }
  }
  function vignette(ctx, W, H, a = 0.45) { ctx.fillStyle = rad(ctx, W / 2, H / 2, Math.hypot(W, H) / 1.6, [[0.55, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${a})`]]); ctx.fillRect(0, 0, W, H); }

  const SCENES = {
    gece: { name: 'Gece ve cami', dark: true, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, lin(ctx, 0, 0, 0, H, [[0, '#070d1f'], [0.55, '#10264a'], [1, '#1d5b6b']]));
      stars(ctx, W, H, 260, r); moon(ctx, W * 0.86, H * 0.1, Math.min(W, H) * 0.09);
      ctx.fillStyle = rad(ctx, W / 2, H, W * 0.7, [[0, 'rgba(233,180,74,.25)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H);
      mosque(ctx, W, H, '#050a14', 0.95, 1);
    } },
    gunbatimi: { name: 'Gün batımı', dark: true, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, lin(ctx, 0, 0, 0, H, [[0, '#2a1446'], [0.45, '#b0466a'], [0.75, '#f08a4b'], [1, '#f9c76b']]));
      ctx.fillStyle = rad(ctx, W / 2, H * 0.78, Math.min(W, H) * 0.35, [[0, 'rgba(255,236,170,1)'], [0.25, 'rgba(255,214,130,.9)'], [1, 'rgba(255,190,110,0)']]); ctx.fillRect(0, 0, W, H);
      stars(ctx, W, H, 50, r, 0.3); mosque(ctx, W, H, '#1c0d22', 1, 1);
    } },
    safak: { name: 'Seher vakti', dark: false, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, lin(ctx, 0, 0, 0, H, [[0, '#9fb6d8'], [0.5, '#e9d3c6'], [1, '#f6e8cf']]));
      for (let i = 0; i < 7; i++) { ctx.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.2})`; ctx.beginPath(); ctx.ellipse(r() * W, H * (0.15 + r() * 0.4), W * (0.15 + r() * 0.2), H * 0.03, 0, 0, 7); ctx.fill(); }
      mosque(ctx, W, H, 'rgba(90,80,110,.55)', 0.8, 0.96); mosque(ctx, W, H, '#5b4a66', 1.05, 1.02);
    } },
    isik: { name: 'Nur hüzmesi', dark: true, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, lin(ctx, 0, 0, W * 0.3, H, [[0, '#0f7f7c'], [1, '#062e2d']]));
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) { const x = W * (0.15 + r() * 0.7), sp = W * (0.05 + r() * 0.12); ctx.fillStyle = lin(ctx, x, 0, x, H, [[0, 'rgba(255,240,200,.22)'], [1, 'rgba(255,240,200,0)']]); ctx.beginPath(); ctx.moveTo(x - sp * 0.2, -10); ctx.lineTo(x + sp * 0.2, -10); ctx.lineTo(x + sp * 2 + W * 0.1, H); ctx.lineTo(x - sp + W * 0.1, H); ctx.fill(); }
      for (let i = 0; i < 140; i++) { ctx.fillStyle = `rgba(255,236,180,${r() * 0.5})`; ctx.beginPath(); ctx.arc(r() * W, r() * H, r() * 2.5 * Math.min(W, H) / 1080, 0, 7); ctx.fill(); }
      ctx.restore(); vignette(ctx, W, H, 0.5);
    } },
    bokeh: { name: 'Altın ışıklar', dark: true, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, lin(ctx, 0, 0, W, H, [[0, '#1a140e'], [1, '#0b2621']]));
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 55; i++) { const x = r() * W, y = r() * H, s = Math.min(W, H) * (0.02 + r() * 0.09), hue = r() > 0.3 ? '233,180,74' : '95,208,180'; ctx.fillStyle = rad(ctx, x, y, s, [[0, `rgba(${hue},${0.12 + r() * 0.3})`], [0.7, `rgba(${hue},${0.05 + r() * 0.12})`], [1, `rgba(${hue},0)`]]); ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); }
      ctx.restore(); vignette(ctx, W, H, 0.4);
    } },
    kandiller: { name: 'Kandiller', dark: true, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, rad(ctx, W / 2, H * 0.35, Math.max(W, H) * 0.8, [[0, '#3d1a57'], [1, '#0e0518']]));
      stars(ctx, W, H, 120, r, 1);
      const n = Math.max(3, Math.round(W / H * 4)), sz = Math.min(W, H) * 0.16;
      for (let i = 0; i < n; i++) {
        const x = W * (i + 0.5) / n + (r() - 0.5) * W * 0.04, len = H * (0.06 + r() * 0.28), s = sz * (0.6 + r() * 0.5) / 160;
        ctx.strokeStyle = 'rgba(233,180,74,.6)'; ctx.lineWidth = Math.max(1, s * 2); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, len); ctx.stroke();
        ctx.fillStyle = rad(ctx, x, len + 90 * s, 150 * s, [[0, 'rgba(255,200,110,.55)'], [1, 'rgba(255,200,110,0)']]); ctx.fillRect(x - 160 * s, len - 70 * s, 320 * s, 330 * s);
        ctx.save(); ctx.translate(x - 50 * s, len); ctx.scale(s, s); ctx.fillStyle = '#e9b44a'; ctx.fill(new Path2D(LANTERN));
        ctx.fillStyle = 'rgba(255,240,200,.85)'; ctx.fillRect(36, 74, 28, 42); ctx.restore();
      }
    } },
    mihrap: { name: 'Mihrap', dark: true, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, lin(ctx, 0, 0, 0, H, [[0, '#123d38'], [1, '#081b19']]));
      ctx.strokeStyle = 'rgba(233,180,74,.08)'; ctx.lineWidth = 1;
      const st = Math.min(W, H) / 14; for (let x = -H; x < W; x += st) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + H, H); ctx.moveTo(x + H, 0); ctx.lineTo(x, H); ctx.stroke(); }
      const aw = Math.min(W * 0.6, H * 0.55), ah = Math.min(H * 0.92, aw * 1.7), ax = W / 2 - aw / 2, ay = H - ah;
      const arch = new Path2D(`M${ax} ${H}L${ax} ${ay + aw * 0.55}C${ax} ${ay + aw * 0.25} ${ax + aw * 0.3} ${ay + aw * 0.08} ${W / 2} ${ay}C${ax + aw * 0.7} ${ay + aw * 0.08} ${ax + aw} ${ay + aw * 0.25} ${ax + aw} ${ay + aw * 0.55}L${ax + aw} ${H}Z`);
      ctx.fillStyle = lin(ctx, 0, ay, 0, H, [[0, '#f6e7b4'], [0.5, '#e9b44a'], [1, '#a8641e']]); ctx.globalAlpha = 0.18; ctx.fill(arch); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#e9b44a'; ctx.lineWidth = Math.min(W, H) / 160; ctx.stroke(arch);
      ctx.save(); ctx.translate(W / 2, ay + aw * 0.06); ctx.scale(0.94, 0.94); ctx.translate(-W / 2, -(ay + aw * 0.06)); ctx.globalAlpha = 0.5; ctx.lineWidth = Math.min(W, H) / 400; ctx.stroke(arch); ctx.restore();
      ctx.fillStyle = rad(ctx, W / 2, ay + ah * 0.35, aw, [[0, 'rgba(255,230,160,.25)'], [1, 'rgba(255,230,160,0)']]); ctx.fillRect(0, 0, W, H);
      vignette(ctx, W, H, 0.45);
    } },
    deniz: { name: 'Sakin deniz', dark: true, draw(ctx, W, H, r) {
      const hz = H * 0.6;
      fillAll(ctx, W, H, lin(ctx, 0, 0, 0, hz, [[0, '#0b1a33'], [1, '#2e5e7e']]));
      stars(ctx, W, H, 140, r, 0.5); moon(ctx, W * 0.5, H * 0.28, Math.min(W, H) * 0.11);
      ctx.fillStyle = lin(ctx, 0, hz, 0, H, [[0, '#1d3f5a'], [1, '#050d18']]); ctx.fillRect(0, hz, W, H - hz);
      for (let i = 0; i < 70; i++) { const y = hz + (H - hz) * Math.pow(r(), 1.4), w = W * (0.02 + r() * 0.12) * (1 - (y - hz) / (H - hz) * 0.3); ctx.fillStyle = `rgba(246,231,180,${0.15 + r() * 0.4})`; ctx.fillRect(W / 2 - w / 2 + (r() - 0.5) * W * 0.15, y, w, Math.max(1, H / 500)); }
    } },
    col: { name: 'Çöl', dark: false, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, lin(ctx, 0, 0, 0, H, [[0, '#f3c98b'], [0.5, '#f6dfb0'], [1, '#e8b170']]));
      ctx.fillStyle = rad(ctx, W * 0.7, H * 0.35, Math.min(W, H) * 0.25, [[0, 'rgba(255,248,220,1)'], [0.3, 'rgba(255,240,200,.7)'], [1, 'rgba(255,240,200,0)']]); ctx.fillRect(0, 0, W, H);
      [['#d99a55', 0.62], ['#c47f3d', 0.72], ['#a7652c', 0.84]].forEach(([c, y], k) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H * y); for (let x = 0; x <= W; x += W / 40) ctx.lineTo(x, H * y - Math.sin(x / W * Math.PI * (1.3 + k * 0.6) + k) * H * 0.05); ctx.lineTo(W, H); ctx.fill(); });
    } },
    gokyuzu: { name: 'Bulutlar', dark: false, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, lin(ctx, 0, 0, 0, H, [[0, '#5f9fd6'], [1, '#d8ecf7']]));
      for (let i = 0; i < 26; i++) { const x = r() * W, y = H * (0.2 + r() * 0.7), s = Math.min(W, H) * (0.08 + r() * 0.14); for (let j = 0; j < 6; j++) { ctx.fillStyle = rad(ctx, x + (r() - 0.5) * s * 2, y + (r() - 0.5) * s * 0.5, s, [[0, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(x - s * 3, y - s * 2, s * 6, s * 4); } }
    } },
    suluboya: { name: 'Suluboya', dark: false, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, '#f6efe0');
      const cols = ['15,127,124', '196,138,18', '95,208,180', '168,100,30', '69,97,154'];
      for (let i = 0; i < 40; i++) { const c = cols[Math.floor(r() * cols.length)], x = r() * W, y = r() * H, s = Math.min(W, H) * (0.08 + r() * 0.25); ctx.fillStyle = rad(ctx, x, y, s, [[0, `rgba(${c},${0.06 + r() * 0.1})`], [0.8, `rgba(${c},${0.03 + r() * 0.05})`], [1, `rgba(${c},0)`]]); ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); }
      grain(ctx, W, H, r, 0.04);
    } },
    kagit: { name: 'Eski kâğıt', dark: false, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, rad(ctx, W / 2, H / 2, Math.hypot(W, H) / 1.7, [[0, '#f8eed6'], [0.7, '#eddcb5'], [1, '#c9a978']]));
      for (let i = 0; i < 30; i++) { const x = r() * W, y = r() * H, s = Math.min(W, H) * (0.03 + r() * 0.1); ctx.fillStyle = rad(ctx, x, y, s, [[0, 'rgba(150,100,40,.06)'], [1, 'rgba(150,100,40,0)']]); ctx.fillRect(x - s, y - s, s * 2, s * 2); }
      grain(ctx, W, H, r, 0.05);
      ctx.strokeStyle = 'rgba(168,100,30,.55)'; const m = Math.min(W, H) * 0.04; ctx.lineWidth = Math.min(W, H) / 300; ctx.strokeRect(m, m, W - 2 * m, H - 2 * m); ctx.lineWidth /= 2; ctx.strokeRect(m * 1.4, m * 1.4, W - 2.8 * m, H - 2.8 * m);
    } },

    daglar: { name: 'Dağlarda gün doğumu', dark: false, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, lin(ctx, 0, 0, 0, H, [[0, '#8fb3d9'], [0.35, '#f4d6b0'], [0.6, '#fbe3b8'], [1, '#f6c98a']]));
      const sx = W * 0.62, sy = H * 0.66;
      ctx.fillStyle = rad(ctx, sx, sy, Math.max(W, H) * 0.6, [[0, 'rgba(255,250,225,1)'], [0.08, 'rgba(255,236,180,.95)'], [0.35, 'rgba(255,214,150,.35)'], [1, 'rgba(255,214,150,0)']]); ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 9; i++) { ctx.fillStyle = `rgba(255,255,255,${0.12 + r() * 0.18})`; ctx.beginPath(); ctx.ellipse(r() * W, H * (0.08 + r() * 0.3), W * (0.12 + r() * 0.2), H * 0.025, 0, 0, 7); ctx.fill(); }
      const layers = [['#c9a7a0', 0.7], ['#a88a8f', 0.76], ['#7d6a78', 0.83], ['#4f4a5a', 0.9], ['#2f3a36', 0.97]];
      layers.forEach(([c, y], k) => {
        ctx.fillStyle = c; ctx.globalAlpha = 0.55 + k * 0.1; ctx.beginPath(); ctx.moveTo(0, H);
        let yy = H * y; for (let x = 0; x <= W + 20; x += W / 60) { yy += (r() - 0.5) * H * 0.012; yy = Math.min(H * (y + 0.04), Math.max(H * (y - 0.06), yy)); ctx.lineTo(x, yy - Math.sin(x / W * (3 + k) + k * 2) * H * 0.025); }
        ctx.lineTo(W, H); ctx.fill();
        ctx.globalAlpha = 1; ctx.fillStyle = lin(ctx, 0, H * (y - 0.03), 0, H * (y + 0.04), [[0, 'rgba(255,240,215,.45)'], [1, 'rgba(255,240,215,0)']]); ctx.fillRect(0, H * (y - 0.03), W, H * 0.07);
      });
    } },
    bordo: { name: 'Bordo kadife', dark: true, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, rad(ctx, W / 2, H / 2, Math.hypot(W, H) / 1.8, [[0, '#8c1d2a'], [0.6, '#5a0f19'], [1, '#2a0509']]));
      grain(ctx, W, H, r, 0.05);
      const s = Math.min(W, H) / 11;
      [[0, 0], [W, 0], [0, H], [W, H]].forEach(([cx, cy]) => {
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Math.min(W, H) * 0.38, 0, 7); ctx.clip();
        ctx.strokeStyle = 'rgba(233,180,74,.75)'; ctx.lineWidth = Math.max(1, s / 22);
        for (let x = -s; x < W + s; x += s) for (let y = -s; y < H + s; y += s) {
          if (Math.hypot(x - cx, y - cy) > Math.min(W, H) * 0.42) continue;
          ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, rr = i % 2 ? s * 0.3 : s * 0.42; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x + s * 0.42, y); ctx.lineTo(x + s * 0.58, y); ctx.moveTo(x, y + s * 0.42); ctx.lineTo(x, y + s * 0.58); ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(243,198,78,.9)'; ctx.lineWidth = Math.max(2, s / 9); ctx.beginPath(); ctx.arc(cx, cy, Math.min(W, H) * 0.385, 0, 7); ctx.stroke();
      });
      vignette(ctx, W, H, 0.35);
    } },
    krem: { name: 'Krem tezhip', dark: false, draw(ctx, W, H, r) {
      fillAll(ctx, W, H, rad(ctx, W / 2, H * 0.45, Math.hypot(W, H) / 1.6, [[0, '#fffaf0'], [0.7, '#f5ead3'], [1, '#e6d3ad']]));
      grain(ctx, W, H, r, 0.03);
      const m = Math.min(W, H) * 0.035; ctx.strokeStyle = '#c89a3c'; ctx.lineWidth = Math.max(2, Math.min(W, H) / 260);
      ctx.strokeRect(m, m, W - 2 * m, H - 2 * m); ctx.lineWidth /= 2.5; ctx.strokeRect(m * 1.5, m * 1.5, W - 3 * m, H - 3 * m);
      const leaf = (x, y, a, s, c) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(s * 0.3, -s * 0.4, s * 0.8, -s * 0.3, s, 0); ctx.bezierCurveTo(s * 0.8, s * 0.3, s * 0.3, s * 0.4, 0, 0); ctx.fill(); ctx.restore(); };
      const flower = (x, y, s) => { for (let i = 0; i < 5; i++) leaf(x, y, i * Math.PI * 2 / 5 - Math.PI / 2, s, '#9b2335'); ctx.fillStyle = '#e9b44a'; ctx.beginPath(); ctx.arc(x, y, s * 0.22, 0, 7); ctx.fill(); };
      const S = Math.min(W, H) * 0.06;
      [[m * 3, m * 3, 1, 1], [W - m * 3, m * 3, -1, 1], [m * 3, H - m * 3, 1, -1], [W - m * 3, H - m * 3, -1, -1]].forEach(([x, y, dx, dy]) => {
        ctx.strokeStyle = '#6f8a4a'; ctx.lineWidth = Math.max(1.5, S / 14); ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + dx * S * 2, y, x + dx * S * 2.5, y + dy * S * 1.2, x + dx * S * 4, y + dy * S * 0.6); ctx.moveTo(x, y); ctx.bezierCurveTo(x, y + dy * S * 2, x + dx * S * 1.2, y + dy * S * 2.5, x + dx * S * 0.6, y + dy * S * 4); ctx.stroke();
        leaf(x + dx * S * 2, y + dy * S * 0.35, dy > 0 ? 0.3 * dx : -0.3 * dx, S * 0.9, '#6f8a4a'); leaf(x + dx * S * 0.35, y + dy * S * 2, Math.PI / 2 * dy, S * 0.9, '#6f8a4a');
        flower(x + dx * S * 0.9, y + dy * S * 0.9, S * 0.7);
      });
      flower(W / 2, m * 2.6, S * 0.55);
    } },
  };
  function renderScene(id, W, H, seed = 1, scale = 1) {
    const cv = document.createElement('canvas'); cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
    const ctx = cv.getContext('2d'); ctx.scale(scale, scale); SCENES[id].draw(ctx, W, H, rng(seed)); return cv;
  }

  // ---------- Paletler (Alternatif butonu) ----------
  const PALETTES = [
    { name: 'Zümrüt', bg: ['#0f3d36', '#0b2621', 180], ink: '#ffffff', accent: '#e9b44a', soft: '#f1e6cc', pat: 'yildiz', po: 0.07 },
    { name: 'Krem', bg: ['#f4ecda', '#e6d7b5', 180], ink: '#2b2620', accent: '#a8641e', soft: '#5b4a36', pat: 'kafes', po: 0.1 },
    { name: 'Gece camii', scene: 'gece', ink: '#ffffff', accent: '#f6d27a', soft: '#cfd8ea' },
    { name: 'Turkuaz', bg: ['#0f7f7c', '#073b3a', 160], ink: '#ffffff', accent: '#f3d27a', soft: '#e6f4f1', pat: 'rozet', po: 0.08 },
    { name: 'Gece mavisi', bg: ['#1c2a4a', '#0d1426', 160], ink: '#ffffff', accent: '#e9b44a', soft: '#a9b8d3', pat: 'sekizgen', po: 0.06 },
    { name: 'Mihrap', scene: 'mihrap', ink: '#ffffff', accent: '#e9b44a', soft: '#f1e6cc' },
    { name: 'Bordo', bg: ['#5a1424', '#2a0910', 160], ink: '#ffffff', accent: '#e9b44a', soft: '#f0d9d9', pat: 'arabesk', po: 0.08 },
    { name: 'Eski kâğıt', scene: 'kagit', ink: '#3a2a18', accent: '#a8641e', soft: '#5b4a36' },
    { name: 'Gece moru', bg: ['#4a1f66', '#120620', 'radial'], ink: '#ffffff', accent: '#e9b44a', soft: '#e4d6f0', pat: 'hilal', po: 0.12 },
    { name: 'Nur', scene: 'isik', ink: '#ffffff', accent: '#f6d27a', soft: '#e6f4f1' },
    { name: 'Altın', bg: ['#b9801c', '#5c3604', 150], ink: '#ffffff', accent: '#1a140e', soft: '#fff3d6', pat: 'zellij', po: 0.1 },
    { name: 'Seher', scene: 'safak', ink: '#2b2140', accent: '#7a3f6b', soft: '#4a3d5c' },
    { name: 'Gökyüzü', bg: ['#e9eef6', '#a9b8d3', 180], ink: '#16233d', accent: '#0f7f7c', soft: '#45619a', pat: 'kemer', po: 0.12 },
    { name: 'Altın ışıklar', scene: 'bokeh', ink: '#ffffff', accent: '#e9b44a', soft: '#f1e6cc' },
    { name: 'Suluboya', scene: 'suluboya', ink: '#1f3b38', accent: '#a8641e', soft: '#3d5a57' },
    { name: 'Dağlar', scene: 'daglar', ink: '#0f2e2a', accent: '#7a1a22', soft: '#2b3a36', haze: 0.55 },
    { name: 'Bordo kadife', scene: 'bordo', ink: '#ffffff', accent: '#f3c64e', soft: '#f6e7c4' },
    { name: 'Krem tezhip', scene: 'krem', ink: '#2b2620', accent: '#7a1a22', soft: '#5b4a36' },
    { name: 'Gün batımı', scene: 'gunbatimi', ink: '#ffffff', accent: '#ffe2a3', soft: '#fff0dc' },
  ];

  window.HPBg = { PATTERNS, SCENES, PALETTES, renderScene, mosquePath, CRESCENT, LANTERN };
})();

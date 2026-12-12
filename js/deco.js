/* Süs ve vurgu şekilleri: fırça darbesi, Osmanlı etiketi, hap, kartuş çerçeve, rozet, ayraç, lale */
(() => {
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const f = n => n.toFixed(1);

  const GOLD = ['#fff1b8', '#f3c64e', '#b8821c', '#f6d77a', '#9a6512'];
  function vgrad(h, stops) { return new fabric.Gradient({ type: 'linear', coords: { x1: 0, y1: 0, x2: 0, y2: h }, colorStops: stops.map((c, i) => ({ offset: i / (stops.length - 1), color: c })) }); }
  const gold = h => vgrad(h, GOLD);
  function shade(hex, k) { // k>0 açar, k<0 koyulaştırır
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
    const t = k > 0 ? 255 : 0, p = Math.abs(k); r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
    return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const body = (h, c) => vgrad(h, [shade(c, 0.18), c, shade(c, -0.25)]);

  // ---- yollar ----
  function brushPath(w, h, r) {
    const p = []; const n = 22;
    for (let i = 0; i <= n; i++) p.push([w * i / n, r() * h * 0.1 + (i === 0 || i === n ? h * 0.08 : 0)]);
    for (let i = 1; i < 9; i++) p.push([w + (i % 2 ? h * (0.08 + r() * 0.28) : -h * r() * 0.08), h * i / 9]);
    for (let i = n; i >= 0; i--) p.push([w * i / n, h - r() * h * 0.1]);
    for (let i = 8; i > 0; i--) p.push([(i % 2 ? -h * (0.08 + r() * 0.3) : h * r() * 0.08), h * i / 9]);
    return 'M' + p.map(([x, y]) => f(x) + ' ' + f(y)).join('L') + 'Z';
  }
  const labelPath = (w, h, o = 0) => { const n = h * 0.42; return `M${f(o)} ${f(o + h / 2)}L${f(o + n)} ${f(o)}L${f(o + w - n)} ${f(o)}L${f(o + w)} ${f(o + h / 2)}L${f(o + w - n)} ${f(o + h)}L${f(o + n)} ${f(o + h)}Z`; };
  const arrowPath = (w, h, o = 0) => { const n = h * 0.32; return `M${f(o)} ${f(o)}L${f(o + w - n)} ${f(o)}L${f(o + w)} ${f(o + h / 2)}L${f(o + w - n)} ${f(o + h)}L${f(o)} ${f(o + h)}Z`; };
  function cartouchePath(w, h, o = 0) {
    const c = Math.min(w, h) * 0.07, p = Math.min(w, h) * 0.055;
    const X = x => f(o + x), Y = y => f(o + y);
    return `M${X(c)} ${Y(0)}L${X(w * 0.36)} ${Y(0)}C${X(w * 0.43)} ${Y(0)} ${X(w * 0.45)} ${Y(-p)} ${X(w * 0.5)} ${Y(-p * 1.25)}C${X(w * 0.55)} ${Y(-p)} ${X(w * 0.57)} ${Y(0)} ${X(w * 0.64)} ${Y(0)}` +
      `L${X(w - c)} ${Y(0)}A${f(c)} ${f(c)} 0 0 0 ${X(w)} ${Y(c)}L${X(w)} ${Y(h - c)}A${f(c)} ${f(c)} 0 0 0 ${X(w - c)} ${Y(h)}` +
      `L${X(w * 0.64)} ${Y(h)}C${X(w * 0.57)} ${Y(h)} ${X(w * 0.55)} ${Y(h + p)} ${X(w * 0.5)} ${Y(h + p * 1.25)}C${X(w * 0.45)} ${Y(h + p)} ${X(w * 0.43)} ${Y(h)} ${X(w * 0.36)} ${Y(h)}` +
      `L${X(c)} ${Y(h)}A${f(c)} ${f(c)} 0 0 0 ${X(0)} ${Y(h - c)}L${X(0)} ${Y(c)}A${f(c)} ${f(c)} 0 0 0 ${X(c)} ${Y(0)}Z`;
  }
  const octPath = (r, o = 0) => { const k = []; for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; k.push(f(o + r + Math.cos(a) * r) + ' ' + f(o + r + Math.sin(a) * r)); } return 'M' + k.join('L') + 'Z'; };
  const TULIP = 'M0 -34C9 -24 15 -10 11 4C8 12 4 15 0 22C-4 15 -8 12 -11 4C-15 -10 -9 -24 0 -34ZM-12 4C-26 -2 -28 -16 -20 -26C-18 -12 -15 -4 -12 4ZM12 4C26 -2 28 -16 20 -26C18 -12 15 -4 12 4ZM-2 22L2 22L2 38L-2 38ZM-16 30C-8 26 -3 28 0 34C3 28 8 26 16 30C8 34 4 34 0 38C-4 34 -8 34 -16 30Z';

  // Katmanlı (altın kenarlı) şekil: dış altın + iç renk + ince iç çizgi
  function framed(pathFn, w, h, fill, opts = {}) {
    const b = Math.max(2, h * (opts.border || 0.07));
    const outer = new fabric.Path(pathFn(w, h, 0), { fill: gold(h), objectCaching: false });
    const inner = new fabric.Path(pathFn(w - 2 * b, h - 2 * b, b), { fill: typeof fill === 'string' ? body(h, fill) : fill });
    const parts = [outer, inner];
    if (opts.line !== false) parts.push(new fabric.Path(pathFn(w - 5 * b, h - 5 * b, 2.5 * b), { fill: 'transparent', stroke: 'rgba(246,215,122,.75)', strokeWidth: Math.max(1, b * 0.35) }));
    return parts;
  }

  // ---- stiller ----
  const STYLES = {
    firca: { name: 'Fırça', colors: ['#7a1a22', '#e9b44a', '#123a4a', '#f6e7c4', '#ffd21f', '#c0141a', '#0f3d36'], pad: [0.45, 0.16] },
    etiket: { name: 'Osmanlı etiket', colors: ['#7a1a22', '#0f3d36', '#f3c64e', '#123a4a', '#f6ecd4'], pad: [0.95, 0.24] },
    hap: { name: 'Hap', colors: ['#0f3d36', '#7a1a22', '#123a4a', '#f6ecd4'], pad: [0.85, 0.26] },
    ok: { name: 'Ok kutu', colors: ['#fbf4e4', '#0f3d36', '#7a1a22'], pad: [0.55, 0.3] },
    kartus: { name: 'Kartuş', colors: ['#fbf4e4', '#0f3d36', '#7a1a22'], pad: [1.0, 0.85] },
    rozet: { name: 'Sekizgen rozet', colors: ['#0f3d36', '#7a1a22', '#123a4a'], pad: [0.4, 0.4] },
    daire: { name: 'Daire rozet', colors: ['#0f3d36', '#7a1a22', '#123a4a'], pad: [0.4, 0.4] },
    serit: { name: 'Eğik şerit', colors: ['#c0141a', '#ffd21f', '#0f3d36', '#7a1a22'], pad: [0.5, 0.12] },
    kutu: { name: 'Yumuşak kutu', colors: ['#000000', '#0f2e1a', '#ffffff', '#f6ecd4'], pad: [0.8, 0.65] },
  };

  // Yazının arkasına konacak şekli üretir (merkez orijinli)
  function make(style, w, h, color, seed = 7) {
    const r = rng(seed); let parts;
    switch (style) {
      case 'firca': {
        const main = new fabric.Path(brushPath(w, h, r), { fill: body(h, color) });
        parts = [main];
        for (let i = 0; i < 7; i++) {
          const y = h * (0.1 + r() * 0.8), th = h * (0.03 + r() * 0.05), right = r() > 0.5, len = h * (0.3 + r() * 0.9);
          const x1 = right ? w - h * 0.1 : -len + h * 0.1, x2 = right ? w + len : h * 0.1;
          parts.push(new fabric.Path(`M${f(x1)} ${f(y)}L${f(x2)} ${f(y + th * 0.3)}L${f(x2)} ${f(y + th)}L${f(x1)} ${f(y + th)}Z`, { fill: color, opacity: 0.55 + r() * 0.4 }));
        }
        for (let i = 0; i < 5; i++) { const y = h * (0.15 + r() * 0.7); parts.push(new fabric.Rect({ left: w * r() * 0.3, top: y, width: w * (0.3 + r() * 0.6), height: Math.max(1, h * 0.012), fill: '#ffffff', opacity: 0.08 })); }
        break;
      }
      case 'etiket': parts = framed(labelPath, w, h, color); break;
      case 'hap': parts = framed((W, H, o) => `M${f(o + H / 2)} ${f(o)}L${f(o + W - H / 2)} ${f(o)}A${f(H / 2)} ${f(H / 2)} 0 0 1 ${f(o + W - H / 2)} ${f(o + H)}L${f(o + H / 2)} ${f(o + H)}A${f(H / 2)} ${f(H / 2)} 0 0 1 ${f(o + H / 2)} ${f(o)}Z`, w, h, color); break;
      case 'ok': parts = framed(arrowPath, w, h, color, { border: 0.05 }); break;
      case 'kartus': parts = framed(cartouchePath, w, h, color, { border: Math.min(0.025, 12 / h) }); break;
      case 'rozet': { const s = Math.max(w, h); parts = framed((W, H, o) => octPath(W / 2, o), s, s, color, { border: 0.08 }); break; }
      case 'daire': {
        const s = Math.max(w, h);
        parts = framed((W, H, o) => `M${f(o)} ${f(o + W / 2)}A${f(W / 2)} ${f(W / 2)} 0 1 1 ${f(o + W)} ${f(o + W / 2)}A${f(W / 2)} ${f(W / 2)} 0 1 1 ${f(o)} ${f(o + W / 2)}Z`, s, s, color, { border: 0.08 });
        const d = s * 0.16;
        [[-d * 1.2, s / 2], [s + d * 1.2, s / 2]].forEach(([x, y]) => parts.push(new fabric.Path(`M${f(x - d)} ${f(y)}L${f(x)} ${f(y - d * 0.45)}L${f(x + d)} ${f(y)}L${f(x)} ${f(y + d * 0.45)}Z`, { fill: gold(s) })));
        break;
      }
      case 'serit': { const s = h * 0.35; parts = [new fabric.Path(`M${f(s)} 0L${f(w + s)} 0L${f(w)} ${f(h)}L0 ${f(h)}Z`, { fill: body(h, color), stroke: '#ffffff', strokeWidth: Math.max(1, h * 0.03) })]; break; }
      case 'kutu': parts = [new fabric.Rect({ width: w, height: h, rx: h * 0.12, ry: h * 0.12, fill: color, opacity: color === '#ffffff' || color === '#f6ecd4' ? 0.6 : 0.38, shadow: new fabric.Shadow({ color, blur: h * 0.25 }) })]; break;
      default: return null;
    }
    const g = new fabric.Group(parts, { originX: 'center', originY: 'center', objectCaching: true });
    return g;
  }

  // Bağımsız süsler
  function divider(width, color = null, u = 1, kind = 'elmas') {
    const h = 14 * u, gw = width / 2 - 26 * u, g = color ? color : gold(h * 2);
    const left = new fabric.Path(`M0 ${f(h / 2)}L${f(gw)} ${f(h / 2 - 2.2 * u)}L${f(gw)} ${f(h / 2 + 2.2 * u)}Z`, { fill: g });
    const right = new fabric.Path(`M${f(width)} ${f(h / 2)}L${f(width - gw)} ${f(h / 2 - 2.2 * u)}L${f(width - gw)} ${f(h / 2 + 2.2 * u)}Z`, { fill: g });
    const cx = width / 2, cy = h / 2, d = 16 * u;
    const parts = [left, right];
    if (kind === 'lale') {
      const t = new fabric.Path(TULIP, { fill: g, scaleX: u * 0.75, scaleY: u * 0.75, left: cx, top: cy, originX: 'center', originY: 'center' }); parts.push(t);
    } else {
      parts.push(new fabric.Path(`M${f(cx - d)} ${f(cy)}L${f(cx)} ${f(cy - d * 0.8)}L${f(cx + d)} ${f(cy)}L${f(cx)} ${f(cy + d * 0.8)}Z`, { fill: g }));
      parts.push(new fabric.Path(`M${f(cx - d * 0.5)} ${f(cy)}L${f(cx)} ${f(cy - d * 0.4)}L${f(cx + d * 0.5)} ${f(cy)}L${f(cx)} ${f(cy + d * 0.4)}Z`, { fill: '#7a1a22' }));
      [cx - d * 1.6, cx + d * 1.6].forEach(x => parts.push(new fabric.Circle({ left: x, top: cy, radius: 3 * u, originX: 'center', originY: 'center', fill: g })));
    }
    return new fabric.Group(parts, { originX: 'center', originY: 'center', name: 'Süslü ayraç' });
  }
  function tulip(size, color) { const p = new fabric.Path(TULIP, { fill: color || gold(72), originX: 'center', originY: 'center', name: 'Lale süsü' }); p.scaleToHeight(size); return p; }
  function cartoucheFrame(w, h, fill = '#fbf4e4') {
    return new fabric.Group(framed(cartouchePath, w, h, vgrad(h, ['#fffdf6', fill, '#efe1c0']), { border: Math.min(0.02, 14 / h) }), { originX: 'center', originY: 'center', name: 'Kartuş çerçeve' });
  }

  window.HPDeco = { STYLES, make, divider, tulip, cartoucheFrame, gold, vgrad, shade, GOLD };
})();

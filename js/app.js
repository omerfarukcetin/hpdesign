/* HP Design — Huzur Pınarı tasarım stüdyosu */
(async () => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = window.HPStore, BG = window.HPBg, DECO = window.HPDeco, V = window.HPVoice;
  const newId = () => Math.random().toString(36).slice(2, 10);

  // ---------- Sabitler ----------
  const FORMATS = {
    ig_square:   { name: 'Instagram kare · 1080×1080', w: 1080, h: 1080 },
    ig_portrait: { name: 'Instagram dikey · 1080×1350', w: 1080, h: 1350 },
    story:       { name: 'Story / Reels / Shorts · 1080×1920', w: 1080, h: 1920, safe: { x: 90, y: 250, w: 900, h: 1370 }, brandBox: { x: 0, y: 200, w: 1080, h: 1480 } },
    yt_thumb:    { name: 'YouTube küçük resim · 1280×720', w: 1280, h: 720, safe: { x: 64, y: 56, w: 1152, h: 560 } },
    yt_banner:   { name: 'YouTube kanal kapağı · 2560×1440', w: 2560, h: 1440, safe: { x: 507, y: 508, w: 1546, h: 423 }, brandInSafe: true },
    fb_post:     { name: 'Facebook / X / bağlantı · 1200×630', w: 1200, h: 630, safe: { x: 70, y: 60, w: 1060, h: 510 } },
  };
  const FONTS = ['Merriweather', 'Plus Jakarta Sans', 'Montserrat', 'Poppins', 'Oswald', 'Bebas Neue', 'Lora', 'Playfair Display', 'Cormorant Garamond', 'Amiri', 'Scheherazade New', 'Noto Naskh Arabic', 'Reem Kufi'];
  const ARABIC = new Set(['Amiri', 'Scheherazade New', 'Noto Naskh Arabic', 'Reem Kufi']);
  const GRADS = [['#0f3d36', '#0b2621', 180], ['#0f7f7c', '#073b3a', 160], ['#1c2a4a', '#0d1426', 160], ['#f4ecda', '#e6d7b5', 180], ['#c48a12', '#6b4205', 150],
    ['#5a1424', '#2a0910', 160], ['#5fd0b4', '#1d8f8c', 135], ['#e9eef6', '#a9b8d3', 180], ['#4a1f66', '#120620', 'radial'], ['#1a1a1a', '#000000', 'radial']];
  const EXTRA = ['name', 'hp', 'selectable', 'evented', 'hasControls', 'lockMovementX', 'lockMovementY', 'lockScalingX', 'lockScalingY', 'lockRotation', 'direction', 'paintFirst', 'styles'];
  const DEFAULT_BRAND = {
    name: 'Huzur Pınarı', site: 'huzurpinari.com', handle: '@huzurpinari', logo: null,
    showName: false, showSite: true, showHandle: false, pos: 'bc', scale: 1, auto: true, style: 'hap', pill: '#0f3d36',
    colors: ['#0f7f7c', '#c48a12', '#7a1a22', '#0f3d36', '#f6ecd4'], font: 'Merriweather', colorMode: 'auto'
  };
  const TEXT_GOLD = ['#fff6c8', '#ffd84a', '#e0a21c', '#fff0a0', '#b8700f'];

  // ---------- Durum ----------
  let fmtKey = 'ig_square', W = 1080, H = 1080, zoom = 1;
  const savedBrand = await S.get('brand').catch(() => null);
  let brand = { ...DEFAULT_BRAND, ...(savedBrand || {}) };
  if (savedBrand && !savedBrand.style) Object.assign(brand, { style: 'hap', showName: false, font: 'Merriweather' });
  let current = { id: null, name: '' };
  let recent = (await S.get('recentImgs').catch(() => null)) || [];
  let aiImgs = (await S.get('aiImgs').catch(() => null)) || [];
  let content = (await S.get('content').catch(() => null)) || {};
  let previewMode = false;
  let autoBg = null, recommended = []; // otomatik üretimde konuya uygun fotoğraf ve önerilen şablonlar
  const PHOTO_SCENES = new Set(['daglar', 'gece', 'gunbatimi', 'safak', 'isik', 'deniz', 'gokyuzu', 'col', 'kandiller']);
  // Önizleme çizimi ile kullanıcı işlemleri aynı anda tuvale dokunmasın diye sıraya alınır
  let busy = Promise.resolve();
  function exclusive(fn) { const p = busy.then(() => fn()); busy = p.catch(e => console.error(e)); return p; }
  const X = fn => (...a) => exclusive(() => fn(...a));

  fabric.textureSize = 4096;
  fabric.Object.prototype.set({ transparentCorners: false, cornerColor: '#0f7f7c', cornerStrokeColor: '#fff', borderColor: '#0f7f7c', cornerStyle: 'circle', cornerSize: 14, padding: 4, borderScaleFactor: 1.5 });
  if (matchMedia('(pointer:coarse)').matches) fabric.Object.prototype.set({ cornerSize: 22, touchCornerSize: 34 });

  const main = new fabric.Canvas('c', { preserveObjectStacking: true, backgroundColor: '#ffffff', enableRetinaScaling: true, stopContextMenu: true });
  let canvas = main; // önizleme üretirken geçici tuvale çevrilir
  main.wrapperEl.appendChild($('#guides'));
  const snapV = document.createElement('div'), snapH = document.createElement('div');
  [snapV, snapH].forEach(d => { d.style.cssText = 'position:absolute;background:#e9b44a;pointer-events:none;display:none;z-index:5'; main.wrapperEl.appendChild(d); });
  snapV.style.cssText += ';top:0;bottom:0;width:1px;left:50%'; snapH.style.cssText += ';left:0;right:0;height:1px;top:50%';

  const F = () => FORMATS[fmtKey];
  const box = () => F().safe || { x: Math.round(Math.min(W, H) * 0.1), y: Math.round(Math.min(W, H) * 0.1), w: W - 2 * Math.round(Math.min(W, H) * 0.1), h: H - 2 * Math.round(Math.min(W, H) * 0.1) };
  const unit = () => { const b = box(); return Math.min(b.w / 864, b.w > b.h * 1.2 ? b.h / 500 : b.h / 864); };
  const isText = o => o && (o.type === 'textbox' || o.type === 'i-text' || o.type === 'text');
  const BGN = ['__bg', '__bgimg', '__bgov', '__bgpat'];
  const isBgPart = o => o && BGN.includes(o.name);
  const isDeco = o => o && o.name === '__deco';
  const byName = n => canvas.getObjects().find(o => o.name === n);
  const userObjects = () => canvas.getObjects().filter(o => !isBgPart(o) && !isDeco(o));

  // ---------- Yardımcılar ----------
  function toast(msg, ms = 2400) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), ms); }
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  async function ensureFonts(list) {
    const uniq = [...new Set(list.filter(Boolean))];
    await Promise.all(uniq.flatMap(f => ['400', '700', '900', 'italic 400', 'italic 700', 'italic 900'].map(w => document.fonts.load(`${w} 40px "${f}"`).catch(() => { }))));
    uniq.forEach(f => fabric.util.clearFabricFontCache(f));
  }
  function hexOf(c, fallback = '#ffffff') {
    if (typeof c !== 'string') return fallback;
    if (/^#[0-9a-f]{6}$/i.test(c)) return c;
    if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + [...c.slice(1)].map(x => x + x).join('');
    const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); if (m) return '#' + m.slice(1, 4).map(n => (+n).toString(16).padStart(2, '0')).join('');
    return fallback;
  }
  const rgba = (hex, a) => { const h = hexOf(hex, '#000000'); return `rgba(${parseInt(h.substr(1, 2), 16)},${parseInt(h.substr(3, 2), 16)},${parseInt(h.substr(5, 2), 16)},${a})`; };
  function lum(hex) { const h = hexOf(hex, '#000000'); const [r, g, b] = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
  function bgIsLight() {
    const img = byName('__bgimg'), ov = byName('__bgov');
    if (ov && ov.hp && ov.hp.amt >= 0.4) return lum(ov.hp.color) > 0.5;
    if (img) return !!(img.hp && img.hp.scene && BG.SCENES[img.hp.scene] && !BG.SCENES[img.hp.scene].dark);
    const bg = byName('__bg'); if (!bg || !bg.hp) return true;
    return (bg.hp.type === 'grad' ? (lum(bg.hp.c1) + lum(bg.hp.c2)) / 2 : lum(bg.hp.c)) > 0.55;
  }
  const inkColor = () => bgIsLight() ? '#0f2e2a' : '#ffffff';
  function readFile(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); }); }
  const blobToURL = b => readFile(b);
  function loadHTMLImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  async function downscaleSrc(src, max = 2560, png = false) {
    const img = await loadHTMLImage(src); const s = Math.min(1, max / Math.max(img.width, img.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    return png ? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg', 0.9);
  }
  async function downscale(file, max = 2560, keepPng = false) {
    const src = await readFile(file);
    if (file.size < 1.2e6 && !keepPng) { const i = await loadHTMLImage(src); if (Math.max(i.width, i.height) <= max) return src; }
    return downscaleSrc(src, max, keepPng || /png|webp|gif|svg/.test(file.type));
  }
  const fabricImg = src => new Promise(res => fabric.Image.fromURL(src, img => res(img), { crossOrigin: 'anonymous' }));
  const upTR = s => (s || '').toLocaleUpperCase('tr-TR');

  // ---------- Arka plan ----------
  function gradientFor(c1, c2, angle) {
    if (angle === 'radial') return new fabric.Gradient({ type: 'radial', coords: { x1: W / 2, y1: H * 0.38, r1: 0, x2: W / 2, y2: H * 0.38, r2: Math.max(W, H) * 0.8 }, colorStops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }] });
    const a = (+angle) * Math.PI / 180, len = Math.abs(W * Math.sin(a)) + Math.abs(H * Math.cos(a)), cx = W / 2, cy = H / 2;
    return new fabric.Gradient({ type: 'linear', coords: { x1: cx - Math.sin(a) * len / 2, y1: cy + Math.cos(a) * len / 2, x2: cx + Math.sin(a) * len / 2, y2: cy - Math.cos(a) * len / 2 }, colorStops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }] });
  }
  function ensureBg() {
    let bg = byName('__bg');
    if (!bg) { bg = new fabric.Rect({ left: 0, top: 0, width: W, height: H, fill: '#ffffff', name: '__bg', selectable: false, evented: false, hp: { type: 'color', c: '#ffffff' } }); canvas.add(bg); }
    bg.set({ left: 0, top: 0, width: W, height: H, scaleX: 1, scaleY: 1 });
    if (bg.hp && bg.hp.type === 'grad') bg.set('fill', gradientFor(bg.hp.c1, bg.hp.c2, bg.hp.angle));
    orderBg(); return bg;
  }
  function orderBg() { let i = 0; BGN.forEach(n => { const o = byName(n); if (o) canvas.moveTo(o, i++); }); }
  function setBgColor(c) { const bg = ensureBg(); bg.set({ fill: c, hp: { ...bg.hp, type: 'color', c } }); canvas.requestRenderAll(); }
  function setBgGradient(c1, c2, angle) { const bg = ensureBg(); bg.set({ fill: gradientFor(c1, c2, angle), hp: { ...bg.hp, type: 'grad', c1, c2, angle } }); canvas.requestRenderAll(); }
  function coverImage(img) { const s = Math.max(W / img.width, H / img.height); img.set({ scaleX: s, scaleY: s, originX: 'center', originY: 'center', left: W / 2, top: H / 2 }); }
  function removeBgImage() { const o = byName('__bgimg'); if (o) canvas.remove(o); }
  async function setBgImage(src, hp = {}) {
    removeBgImage();
    const img = await fabricImg(src);
    img.set({ name: '__bgimg', selectable: false, evented: false, hp }); coverImage(img);
    if (hp.blur) { img.filters = [new fabric.Image.filters.Blur({ blur: hp.blur })]; img.applyFilters(); }
    canvas.add(img); orderBg(); canvas.requestRenderAll();
  }
  async function setScene(id, seed = 1) {
    if (!BG.SCENES[id]) return;
    const cv = BG.renderScene(id, W, H, seed, previewMode ? Math.min(1, 360 / Math.max(W, H)) : 1);
    await setBgImage(cv.toDataURL('image/jpeg', 0.9), { scene: id, seed });
  }
  function setBlur(b) {
    const img = byName('__bgimg'); if (!img) return;
    img.hp = { ...(img.hp || {}), blur: b }; img.filters = b > 0 ? [new fabric.Image.filters.Blur({ blur: b })] : []; img.applyFilters(); canvas.requestRenderAll();
  }
  function setOverlay(color, mode, amt) {
    let ov = byName('__bgov');
    if (!amt) { if (ov) canvas.remove(ov); return; }
    if (!ov) { ov = new fabric.Rect({ name: '__bgov', left: 0, top: 0, selectable: false, evented: false }); canvas.add(ov); }
    let fill;
    if (mode === 'merkez') fill = new fabric.Gradient({ type: 'radial', coords: { x1: W / 2, y1: H / 2, r1: 0, x2: W / 2, y2: H / 2, r2: Math.hypot(W, H) * 0.5 }, colorStops: [{ offset: 0, color: rgba(color, amt) }, { offset: 0.55, color: rgba(color, amt * 0.8) }, { offset: 1, color: rgba(color, 0) }] });
    else if (mode === 'alt') fill = new fabric.Gradient({ type: 'linear', coords: { x1: 0, y1: H * 0.3, x2: 0, y2: H }, colorStops: [{ offset: 0, color: rgba(color, 0) }, { offset: 1, color: rgba(color, amt) }] });
    else if (mode === 'ust') fill = new fabric.Gradient({ type: 'linear', coords: { x1: 0, y1: 0, x2: 0, y2: H * 0.7 }, colorStops: [{ offset: 0, color: rgba(color, amt) }, { offset: 1, color: rgba(color, 0) }] });
    else fill = rgba(color, amt);
    ov.set({ width: W, height: H, fill, opacity: 1, hp: { color, mode, amt } }); orderBg(); canvas.requestRenderAll();
  }
  async function setPattern(id, color = '#e9b44a', op = 0.08, scale = 1) {
    const old = byName('__bgpat'); if (old) canvas.remove(old);
    if (!id || !BG.PATTERNS[id]) { canvas.requestRenderAll(); return; }
    const P = BG.PATTERNS[id], k = Math.min(W, H) / 1080 * scale * 1.2;
    const svg = BG.PATTERNS.svgOf(id, color).replace(`width="${P.w}" height="${P.h}"`, `width="${(P.w * k).toFixed(2)}" height="${(P.h * k).toFixed(2)}"`);
    const img = await loadHTMLImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    canvas.add(new fabric.Rect({ name: '__bgpat', left: 0, top: 0, width: W, height: H, fill: new fabric.Pattern({ source: img, repeat: 'repeat' }), opacity: op, selectable: false, evented: false, hp: { id, color, op, scale } }));
    orderBg(); canvas.requestRenderAll();
  }

  // ---------- Zengin metin: *vurgu* ve altın yaldız ----------
  function emStyle(o) {
    const em = o.hp && o.hp.em;
    if (!em) return { fill: bgIsLight() ? '#7a1a22' : '#e9b44a', fontStyle: 'italic' };
    return typeof em === 'string' ? { fill: em, fontStyle: 'italic' } : { ...em };
  }
  function goldFill(o) { return new fabric.Gradient({ type: 'linear', coords: { x1: 0, y1: 0, x2: 0, y2: o.height }, colorStops: TEXT_GOLD.map((c, i) => ({ offset: i / (TEXT_GOLD.length - 1), color: c })) }); }
  function applyRich(o) {
    if (!isText(o)) return;
    const raw = o.hp && o.hp.raw;
    if (raw != null) {
      if (raw.includes('*')) {
        const st = {}, out = []; let on = false;
        raw.split('\n').forEach((ln, li) => { let s = ''; for (const ch of ln) { if (ch === '*') { on = !on; continue; } if (on) (st[li] = st[li] || {})[s.length] = emStyle(o); s += ch; } out.push(s); });
        o.set({ text: out.join('\n'), styles: st });
      } else o.set({ text: raw, styles: {} });
    }
    o.initDimensions();
    if (o.hp && o.hp.gold) o.set('fill', goldFill(o));
    o.dirty = true;
  }
  const rawOf = o => (o.hp && o.hp.raw != null) ? o.hp.raw : o.text;

  // ---------- Vurgu zeminleri (fırça, etiket, hap...) ----------
  function decoPad(o) { const st = DECO.STYLES[o.hp.deco.style]; const fs = o.fontSize * (o.scaleY || 1), k = o.hp.deco.pad || 1; return { px: st.pad[0] * fs * k, py: st.pad[1] * fs * k }; }
  function textSize(o) { return { w: o.calcTextWidth() * (o.scaleX || 1), h: o.height * (o.scaleY || 1) }; }
  function decoCenter(o) {
    const c = o.getCenterPoint(), bw = o.width * (o.scaleX || 1), { w } = textSize(o);
    const dx = o.textAlign === 'left' ? -(bw - w) / 2 : o.textAlign === 'right' ? (bw - w) / 2 : 0;
    const a = fabric.util.degreesToRadians(o.angle || 0);
    return new fabric.Point(c.x + dx * Math.cos(a), c.y + dx * Math.sin(a));
  }
  const cvOf = o => (o && o.canvas) || canvas;
  const findDeco = o => o && o.hp && o.hp.id ? cvOf(o).getObjects().find(d => isDeco(d) && d.hp && d.hp.decoOf === o.hp.id) : null;
  function ensureDeco(o) {
    if (!isText(o)) return;
    const old = findDeco(o);
    const wasLock = lock; lock = true;
    const cv = cvOf(o);
    if (!o.hp || !o.hp.deco) { if (old) cv.remove(old); lock = wasLock; return; }
    if (!o.hp.id) o.hp.id = newId();
    const { w, h } = textSize(o), { px, py } = decoPad(o);
    const d = DECO.make(o.hp.deco.style, w + 2 * px, h + 2 * py, o.hp.deco.color, o.hp.deco.seed || 7);
    const p = decoCenter(o);
    d.set({ name: '__deco', selectable: false, evented: false, hp: { decoOf: o.hp.id }, angle: o.angle || 0, left: p.x, top: p.y, opacity: o.opacity });
    if (old) cv.remove(old);
    cv.insertAt(d, cv.getObjects().indexOf(o));
    d.setCoords(); lock = wasLock;
  }
  function moveDeco(o) { const d = findDeco(o); if (!d) return; const p = decoCenter(o); d.set({ left: p.x, top: p.y, angle: o.angle || 0, opacity: o.opacity }); d.setCoords(); }
  function refreshAllDecos() { canvas.getObjects().filter(o => isText(o) && o.hp && o.hp.deco).forEach(ensureDeco); }
  function decoEffH(o) {
    let h = o.getScaledHeight();
    if (!(isText(o) && o.hp && o.hp.deco)) return h;
    const st = o.hp.deco.style, { px, py } = decoPad(o);
    if (st === 'rozet' || st === 'daire') return Math.max(textSize(o).w + 2 * px, h + 2 * py);
    h += 2 * py; if (st === 'kartus') h += Math.min(textSize(o).w + 2 * px, h) * 0.14;
    return h;
  }

  // ---------- Şablon bağlamı ----------
  const hasContent = () => Object.values(content).some(v => (v || '').trim());
  function makeCtx(tpl) {
    const b = box(), u = unit();
    const ctx = {
      W, H, box: b, u, fmt: F(), brand,
      fonts: ensureFonts,
      f: (k, def) => hasContent() ? ([].concat(k).map(x => (content[x] || '').trim()).find(Boolean) || '').replace(/\*{2,}/g, '*') : def,
      d: def => hasContent() ? '' : def,
      up: upTR,
      area: (yOff, hFrac) => ({ x: b.x, y: b.y + b.h * yOff, w: b.w, h: b.h * hFrac }),
      bg: setBgGradient, bgColor: setBgColor,
      scene: async id => {
        if (autoBg && PHOTO_SCENES.has(id)) { await setBgImage(autoBg, { auto: true }); setOverlay(tpl && tpl.dark ? '#fff8ea' : '#000000', tpl && tpl.dark ? 'merkez' : 'duz', tpl && tpl.dark ? 0.55 : 0.32); }
        else await setScene(id);
      },
      pattern: setPattern, overlay: (c, m, a) => setOverlay(c, m, a),
      brandColor: c => { const bg = ensureBg(); bg.hp = { ...bg.hp, pill: c }; },
      shadow: k => new fabric.Shadow({ color: `rgba(0,0,0,${k})`, blur: 16 * u, offsetY: 4 * u }),
      add: (...objs) => objs.filter(Boolean).forEach(o => canvas.add(o)),
      text(raw, o = {}) {
        if (raw == null || raw === '') return null;
        const { em, deco, gold, role, widthRatio, fit, ...rest } = o;
        const t = new fabric.Textbox('', { fontFamily: brand.font, fontSize: 40 * u, fill: '#ffffff', textAlign: 'center', originX: 'center', width: b.w * (widthRatio || 0.94), name: 'Metin', ...rest });
        t.hp = { id: newId(), role, raw, em, deco: deco ? { ...deco } : null, gold: !!gold };
        applyRich(t);
        if (fit) { // tek satır: kutuyu genişlet, sığmazsa küçült
          t.set('width', W * 3); t.initDimensions(); t.set('width', t.calcTextWidth() + 4); t.initDimensions();
          if (t.width > fit) t.set({ scaleX: fit / t.width, scaleY: fit / t.width });
          if (gold) t.set('fill', goldFill(t));
        } else if (deco) { t.set('width', Math.min(t.width, t.calcTextWidth() + 4)); t.initDimensions(); if (gold) t.set('fill', goldFill(t)); }
        return t;
      },
      rect: o => { const { role, ...r } = o; const x = new fabric.Rect({ name: 'Şekil', ...r }); x.hp = { role }; return x; },
      line: (len, o = {}) => { const { role, ...r } = o; const x = new fabric.Line([0, 0, len, 0], { name: 'Çizgi', strokeLineCap: 'round', ...r }); x.hp = { role }; return x; },
      star: (r, o = {}) => { const { role, ...rest } = o; const x = new fabric.Polygon(starPoints(r), { originX: 'center', originY: 'center', name: 'Yıldız', ...rest }); x.hp = { role }; return x; },
      divider: (w, kind) => DECO.divider(w, null, u, kind),
      tulip: (s, col) => DECO.tulip(s, col),
      frame: (w, h) => DECO.cartoucheFrame(w, h),
      twoLines(w, color) {
        const g = 40 * u; return new fabric.Group([new fabric.Line([0, 0, w / 2 - g / 2, 0], { stroke: color, strokeWidth: 2.5 * u }), new fabric.Line([w / 2 + g / 2, 0, w, 0], { stroke: color, strokeWidth: 2.5 * u })], { name: 'Çizgiler' });
      },
      numbered(n, raw, { ink, em }) {
        if (!raw) return null;
        const badge = ctx.text(n + '.', { fontFamily: 'Merriweather', fontWeight: 900, fontStyle: 'italic', fontSize: 44 * u, fill: '#fff1c9', role: 'onDeco', name: 'Numara', deco: { style: 'rozet', color: '#0f3d36' } });
        const item = ctx.text(raw, { fontFamily: 'Merriweather', fontWeight: 900, fontSize: 34 * u, fill: ink, em, textAlign: 'left', originX: 'left', role: 'ink', lineHeight: 1.1, width: b.w * 0.72, name: 'Madde', deco: { style: 'ok', color: '#fbf4e4' } });
        const slot = {
          isSlot: true, kids: [item, badge],
          h: () => Math.max(decoEffH(badge), decoEffH(item)),
          scale(f) { [badge, item].forEach(o => o.set({ scaleX: o.scaleX * f, scaleY: o.scaleY * f })); },
          place() {
            const rh = slot.h(), bs = decoEffH(badge), x0 = slot._area.x + slot._area.w * 0.03, cy = slot._top + rh / 2, ip = decoPad(item).px;
            item.set({ originX: 'left', originY: 'center', left: x0 + bs * 0.72 + ip, top: cy });
            badge.set({ originX: 'center', originY: 'center', left: x0 + bs / 2, top: cy });
            canvas.add(item, badge);
          }
        };
        return slot;
      },
      stack(objs, gap, align = 'center', area = b) {
        objs = objs.filter(Boolean);
        const eh = o => o.isSlot ? o.h() : decoEffH(o);
        let f = 1;
        for (let pass = 0; pass < 2; pass++) {
          const hs = objs.map(eh), total = hs.reduce((a, c) => a + c, 0) + gap * f * (objs.length - 1);
          if (pass === 0 && total > area.h) { f = area.h / total * 0.98; objs.forEach(o => o.isSlot ? o.scale(f) : o.set({ scaleX: (o.scaleX || 1) * f, scaleY: (o.scaleY || 1) * f })); continue; }
          let y = area.y + (area.h - total) / 2;
          objs.forEach((o, i) => {
            if (o.isSlot) { o._top = y; o._area = area; }
            else {
              o.set({ originY: 'top', originX: align === 'left' ? 'left' : 'center', left: align === 'left' ? area.x : area.x + area.w / 2, top: y + (hs[i] - o.getScaledHeight()) / 2 });
              o.setCoords();
            }
            y += hs[i] + gap * f;
          });
          break;
        }
      }
    };
    return ctx;
  }
  function starPoints(R) { const r = R * 0.765, pts = []; for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, rr = i % 2 ? r : R; pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr }); } return pts; }

  // ---------- Marka ----------
  async function buildBrand() {
    userObjects().filter(o => o.hp && o.hp.brand).forEach(o => canvas.remove(o));
    const fmt = F(), u = unit() * (brand.scale || 1);
    const bb = fmt.brandInSafe ? fmt.safe : (fmt.brandBox || { x: 0, y: 0, w: W, h: H });
    let g;
    if (brand.style === 'hap') {
      const label = brand.showHandle && brand.handle ? brand.handle : (brand.site || brand.name);
      if (!label) return;
      await ensureFonts([brand.font]);
      const t = new fabric.Text(label, { fontFamily: brand.font, fontWeight: 700, fontSize: 40 * u, fill: '#fff6dc', originX: 'center', originY: 'center', left: 0, top: 0 });
      const pillColor = (byName('__bg') && byName('__bg').hp && byName('__bg').hp.pill) || brand.pill || '#0f3d36';
      const pill = DECO.make('hap', t.width + 1.6 * t.fontSize, t.height + 0.55 * t.fontSize, pillColor);
      pill.set({ left: 0, top: 0 });
      const parts = [pill, t];
      if (brand.logo) { const img = await fabricImg(brand.logo); img.scaleToHeight(t.height * 1.6); img.set({ originX: 'right', originY: 'center', left: -pill.width / 2 - 12 * u, top: 0 }); parts.unshift(img); }
      g = new fabric.Group(parts, { name: 'Marka', hp: { brand: true } });
    } else {
      const sub = [brand.showSite && brand.site, brand.showHandle && brand.handle].filter(Boolean).join('   ·   ');
      if (!brand.logo && !(brand.showName && brand.name) && !sub) return;
      const dark = brand.colorMode === 'dark' || (brand.colorMode === 'auto' && bgIsLight());
      const color = dark ? '#2b2620' : '#ffffff';
      const shadow = byName('__bgimg') ? new fabric.Shadow({ color: 'rgba(0,0,0,.6)', blur: 10 * u }) : null;
      await ensureFonts([brand.font]);
      const parts = []; const lh = 70 * u; let x = 0;
      if (brand.logo) { const img = await fabricImg(brand.logo); img.scaleToHeight(lh); img.set({ left: 0, top: 0 }); parts.push(img); x = img.getScaledWidth() + 16 * u; }
      const texts = [];
      if (brand.showName && brand.name) texts.push(new fabric.Text(brand.name, { fontFamily: brand.font, fontWeight: 800, fontSize: 30 * u, fill: color, shadow }));
      if (sub) texts.push(new fabric.Text(sub, { fontFamily: brand.font, fontWeight: 600, fontSize: 22 * u, fill: color, opacity: 0.85, shadow }));
      const th = texts.reduce((a, t) => a + t.height, 0) + (texts.length > 1 ? 4 * u : 0);
      let ty = (brand.logo ? lh : th) / 2 - th / 2;
      const center = !brand.logo && brand.pos[1] === 'c', tw = Math.max(0, ...texts.map(t => t.width));
      texts.forEach(t => { t.set({ left: center ? x + (tw - t.width) / 2 : x, top: ty }); ty += t.height + 4 * u; parts.push(t); });
      g = new fabric.Group(parts, { name: 'Marka', hp: { brand: true } });
    }
    const m = 40 * unit(), [v, h] = brand.pos, k = fmt.brandInSafe ? 0.4 : 1;
    g.set({
      originX: h === 'l' ? 'left' : h === 'r' ? 'right' : 'center', originY: v === 't' ? 'top' : 'bottom',
      left: h === 'l' ? bb.x + m : h === 'r' ? bb.x + bb.w - m : bb.x + bb.w / 2,
      top: v === 't' ? bb.y + m * k : bb.y + bb.h - m * k,
    });
    canvas.add(g); g.setCoords(); canvas.requestRenderAll();
  }

  // ---------- Geçmiş & otomatik kayıt ----------
  let hist = [], hi = -1, lock = false;
  const json = () => JSON.stringify(main.toJSON(EXTRA));
  const state = () => JSON.stringify({ f: fmtKey, j: main.toJSON(EXTRA) });
  async function restoreState(st) { const o = JSON.parse(st); if (o.f !== fmtKey) await setFormat(o.f, false); await loadJSON(o.j); }
  function snap() {
    if (lock || previewMode) return;
    const j = state(); if (hist[hi] === j) return;
    hist = hist.slice(0, hi + 1); hist.push(j); if (hist.length > 40) hist.shift(); hi = hist.length - 1;
    updUndo(); autosave(); renderLayers();
  }
  const snapSoon = debounce(snap, 400);
  function updUndo() { $('#undo').disabled = hi <= 0; $('#redo').disabled = hi >= hist.length - 1; }
  const loadJSON = j => exclusive(() => loadJSONRaw(j));
  async function loadJSONRaw(j) {
    lock = true;
    await new Promise(res => main.loadFromJSON(j, res));
    const all = main.getObjects().flatMap(o => o.type === 'group' ? o.getObjects() : [o]);
    await ensureFonts(all.filter(isText).map(o => o.fontFamily));
    main.getObjects().forEach(o => { (o.type === 'group' ? o.getObjects() : [o]).forEach(t => { if (isText(t)) { t.initDimensions(); if (t.hp && t.hp.gold) t.set('fill', goldFill(t)); } }); o.setCoords(); });
    main.renderAll(); lock = false; syncBgUI(); renderProps(); renderLayers();
  }
  async function undo() { if (hi > 0) { hi--; await restoreState(hist[hi]); updUndo(); autosave(); } }
  async function redo() { if (hi < hist.length - 1) { hi++; await restoreState(hist[hi]); updUndo(); autosave(); } }
  const autosave = debounce(async () => {
    try { await S.set('current', { fmt: fmtKey, json: json(), id: current.id, name: current.name }); $('#saveState').textContent = 'Taslak kaydedildi'; }
    catch (e) { $('#saveState').textContent = 'Taslak kaydedilemedi'; }
  }, 800);
  function resetHistory() { hist = []; hi = -1; snap(); }

  main.on('object:modified', e => { const t = e.target; if (t) (t.type === 'activeSelection' ? t.getObjects() : [t]).forEach(o => isText(o) && o.hp && o.hp.deco && ensureDeco(o)); if (t && t.type === 'activeSelection') setTimeout(() => { refreshAllDecos(); main.requestRenderAll(); }, 0); snap(); });
  main.on('object:added', () => !lock && snapSoon());
  main.on('object:removed', e => { const o = e.target; if (!lock && isText(o)) { const d = findDeco(o); if (d) { lock = true; main.remove(d); lock = false; } } if (!lock) snapSoon(); });
  main.on('text:changed', e => { const o = e.target; o.hp = { ...(o.hp || {}), raw: o.text }; ensureDeco(o); snapSoon(); syncTextArea(o); });
  ['object:scaling', 'object:rotating'].forEach(ev => main.on(ev, e => { const o = e.target; if (isText(o)) moveDeco(o); }));
  main.on('object:scaling', e => { const o = e.target; if (isText(o) && o.hp && o.hp.deco) ensureDeco(o); });

  // ---------- Ekrana sığdırma & kılavuz ----------
  function fit() {
    const r = $('#wrap').getBoundingClientRect(); const pad = r.width < 500 ? 16 : 40;
    zoom = Math.max(0.03, Math.min((r.width - pad) / W, (r.height - pad) / H));
    main.setDimensions({ width: Math.round(W * zoom), height: Math.round(H * zoom) });
    main.setZoom(zoom); main.calcOffset(); main.requestRenderAll();
    $('#sizeInfo').textContent = `${W}×${H} px · %${Math.round(zoom * 100)}`;
  }
  new ResizeObserver(debounce(fit, 60)).observe($('#wrap'));
  function renderGuides() {
    const g = $('#guides'); g.style.cssText = 'inset:0'; g.innerHTML = '';
    if (!$('#guideToggle').checked) return;
    const pct = (b, cls, label) => `<div class="g ${cls || ''}" style="left:${b.x / W * 100}%;top:${b.y / H * 100}%;width:${b.w / W * 100}%;height:${b.h / H * 100}%"><b>${label}</b></div>`;
    const f = F();
    if (fmtKey === 'yt_banner') g.innerHTML = pct({ x: 0, y: 508, w: W, h: 423 }, 'band', 'Masaüstünde görünen şerit') + pct(f.safe, '', 'Her cihazda görünen alan · 1546×423');
    else if (fmtKey === 'yt_thumb') g.innerHTML = pct(f.safe, '', 'Güvenli alan') + pct({ x: W - 150, y: H - 70, w: 130, h: 52 }, 'band', 'Süre');
    else if (f.safe) g.innerHTML = pct(f.safe, '', fmtKey === 'story' ? 'Arayüzden uzak güvenli alan' : 'Güvenli alan');
  }
  $('#guideToggle').onchange = renderGuides;
  main.on('object:moving', e => {
    const o = e.target, th = 12 / zoom; let c = o.getCenterPoint(), v = false, h = false;
    if (Math.abs(c.x - W / 2) < th) { o.setPositionByOrigin(new fabric.Point(W / 2, c.y), 'center', 'center'); v = true; c = o.getCenterPoint(); }
    if (Math.abs(c.y - H / 2) < th) { o.setPositionByOrigin(new fabric.Point(c.x, H / 2), 'center', 'center'); h = true; }
    if (isText(o)) moveDeco(o);
    snapV.style.display = v ? 'block' : 'none'; snapH.style.display = h ? 'block' : 'none';
  });
  main.on('mouse:up', () => { snapV.style.display = snapH.style.display = 'none'; });

  // ---------- Format ----------
  const fmtSel = $('#fmt');
  fmtSel.innerHTML = Object.entries(FORMATS).map(([k, f]) => `<option value="${k}">${f.name}</option>`).join('');
  const setFormat = (k, rescale = true) => exclusive(() => setFormatRaw(k, rescale));
  async function setFormatRaw(k, rescale = true) {
    const oW = W, oH = H; fmtKey = k; W = F().w; H = F().h; fmtSel.value = k;
    if (rescale) {
      const sx = W / oW, sy = H / oH, s = Math.min(sx, sy);
      lock = true;
      for (const o of main.getObjects().slice()) {
        if (BGN.includes(o.name) || isDeco(o)) continue;
        const c = o.getCenterPoint();
        o.set({ scaleX: o.scaleX * s, scaleY: o.scaleY * s });
        o.setPositionByOrigin(new fabric.Point(c.x * sx, c.y * sy), 'center', 'center'); o.setCoords();
      }
      ensureBg();
      const img = byName('__bgimg'); if (img) { if (img.hp && img.hp.scene) await setScene(img.hp.scene, img.hp.seed); else coverImage(img); }
      const ov = byName('__bgov'); if (ov && ov.hp) setOverlay(ov.hp.color, ov.hp.mode, ov.hp.amt);
      const pt = byName('__bgpat'); if (pt && pt.hp) await setPattern(pt.hp.id, pt.hp.color, pt.hp.op, pt.hp.scale);
      refreshAllDecos();
      if (userObjects().some(o => o.hp && o.hp.brand)) await buildBrand();
      lock = false; snap();
    }
    fit(); renderGuides();
    if ($('#tplGrid').dataset.prev) schedulePreviews();
  }
  fmtSel.onchange = () => setFormat(fmtSel.value, true);

  // ---------- Kenar çubuğu ----------
  const ICONS = {
    sablon: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
    metin: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    ogeler: '<circle cx="8" cy="8" r="5"/><rect x="11" y="11" width="10" height="10" rx="2"/>',
    gorsel: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    arkaplan: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 15l18-12M3 21L21 9"/>',
    marka: '<path d="M12 2l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 15.4 6.7 18.4l1.2-6L3.4 8.3l6-.7z"/>',
    secili: '<path d="M5 3l14 8-6 1.5L10 19z"/>',
    ses: '<path d="M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/>',
    tasarimlar: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  };
  const LABELS = { sablon: 'Şablon', metin: 'Metin', ogeler: 'Öğeler', gorsel: 'Görsel/AI', arkaplan: 'Arka plan', marka: 'Marka', secili: 'Düzenle', ses: 'Ses', tasarimlar: 'Kayıtlı' };
  $('#rail').innerHTML = Object.keys(ICONS).map(k => `<button data-tab="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>${LABELS[k]}</button>`).join('');
  function openTab(k) {
    $$('#rail button').forEach(b => b.classList.toggle('on', b.dataset.tab === k));
    $$('#panel section').forEach(s => s.classList.toggle('on', s.dataset.tab === k));
    if (k === 'tasarimlar') renderDesigns();
    if (k === 'secili') { renderProps(); renderLayers(); }
    if (k === 'arkaplan') { renderScenes(); syncBgUI(); }
    if (k === 'ses' && !$('#vText').value.trim()) $('#vText').value = designText();
  }
  $('#rail').onclick = e => { const b = e.target.closest('button'); if (b) openTab(b.dataset.tab); };

  // ---------- Şablonlar & hızlı içerik ----------
  const orderedTemplates = () => [...recommended.map(id => HPTemplates.find(t => t.id === id)).filter(Boolean), ...HPTemplates.filter(t => !recommended.includes(t.id))];
  function renderTplGrid(previews = {}) {
    $('#tplGrid').innerHTML = orderedTemplates().map(t => previews[t.id] && recommended.includes(t.id)
      ? `<div class="tpl prev rec" data-id="${t.id}"><img src="${previews[t.id]}" alt=""><b class="badge">Önerilen</b><span>${t.name}</span></div>`
      : previews[t.id]
      ? `<div class="tpl prev" data-id="${t.id}"><img src="${previews[t.id]}" alt=""><span>${t.name}</span></div>`
      : `<div class="tpl" data-id="${t.id}" style="background:${t.preview};${t.dark ? 'color:#2b2620' : ''}">${t.ar ? `<span class="ar">${t.ar}</span>` : ''}${t.name}<small>${t.sub}</small></div>`).join('');
  }
  $('#tplGrid').onclick = async e => {
    const el = e.target.closest('.tpl'); if (!el) return;
    if (userObjects().length && hist.length > 1 && !confirm('Mevcut tasarım bu şablonla değiştirilsin mi?')) return;
    await applyTemplate(el.dataset.id);
    if (innerWidth < 860) toast('Şablon uygulandı. Yazılara dokunarak düzenleyebilirsin.');
  };
  async function buildTemplate(t) {
    canvas.clear(); canvas.backgroundColor = '#ffffff'; ensureBg();
    await t.build(makeCtx(t));
    orderBg(); refreshAllDecos();
    if (brand.auto && !t.noBrand) await buildBrand();
  }
  const applyTemplate = id => exclusive(() => applyTemplateRaw(id));
  async function applyTemplateRaw(id) {
    const t = HPTemplates.find(x => x.id === id); if (!t) return;
    lock = true; await buildTemplate(t);
    main.discardActiveObject(); main.renderAll(); lock = false;
    current = { id: null, name: '' }; syncBgUI(); snap();
  }
  // Önizlemeler: her şablon geçici bir tuvalde kullanıcının metniyle çizilir
  let prevRun = 0;
  async function renderPreviews() {
    const run = ++prevRun, out = {};
    const tmp = new fabric.StaticCanvas(null, { width: W, height: H, enableRetinaScaling: false });
    const mult = Math.min(1, 320 / Math.max(W, H));
    $('#previewBtn').disabled = true;
    for (const t of orderedTemplates()) {
      if (t.noPreview) continue;
      if (run !== prevRun) break;
      await exclusive(async () => {
        canvas = tmp; previewMode = true;
        try { await buildTemplate(t); tmp.renderAll(); out[t.id] = tmp.toDataURL({ format: 'jpeg', quality: 0.8, multiplier: mult }); }
        catch (e) { console.warn('önizleme', t.id, e); }
        finally { canvas = main; previewMode = false; }
      });
      renderTplGrid(out); await new Promise(r => setTimeout(r, 0));
    }
    tmp.dispose(); $('#previewBtn').disabled = false; $('#tplGrid').dataset.prev = '1';
  }
  const schedulePreviews = debounce(renderPreviews, 700);
  $$('#contentForm [data-f]').forEach(el => { el.value = content[el.dataset.f] || ''; el.addEventListener('input', () => { content[el.dataset.f] = el.value; S.set('content', content).catch(() => { }); schedulePreviews(); }); });
  $('#previewBtn').onclick = renderPreviews;
  $('#contentClear').onclick = () => { autoBg = null; recommended = []; content = {}; $$('#contentForm [data-f]').forEach(el => el.value = ''); S.set('content', content); renderPreviews(); };


  // ---------- Otomatik oluşturma: metinden tasarıma ----------
  const TYPE_TPL = {
    hadis: ['bordo_hadis', 'cerceve_hadis', 'doga_soz', 'gece_etiket', 'hadis'],
    ayet: ['gece_ayet', 'ayet', 'doga_soz', 'mihrap', 'gece_etiket'],
    dua: ['mihrap', 'doga_soz', 'gece_etiket', 'sade_soz'],
    soz: ['doga_soz', 'sade_soz', 'gece_etiket', 'soz', 'cerceve_hadis'],
    liste: ['liste', 'doga_soz', 'gece_etiket'],
    kandil: ['kandil', 'gece_etiket', 'gece_ayet', 'mihrap'],
    cuma: ['cuma', 'gece_etiket', 'doga_soz'],
    kitap: ['kitap', 'sade_soz', 'doga_soz'],
  };
  const TYPE_SCENE = { hadis: 0, soz: 0, ayet: 2, dua: 2, kandil: 2, cuma: 3, liste: 1, kitap: 9 };
  const AUTO_FIELDS = ['ust', 'metin', 'vurgu', 'alt', 'kapanis', 'kaynak', 'arapca', 'maddeler', 'yt1', 'yt2', 'yt3', 'yt4'];
  const SPLIT_SCHEMA = { type: 'OBJECT', properties: Object.fromEntries([...AUTO_FIELDS, 'tur', 'gorsel'].map(k => [k, { type: 'STRING' }])), required: ['metin', 'tur'] };
  async function geminiText(prompt, schema) {
    const key = V.getKey(); if (!key) throw new Error('anahtar yok');
    const models = [localStorage.getItem('hp-text-model'), 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest', 'gemini-2.5-flash'].filter(Boolean);
    let last;
    for (const m of [...new Set(models)]) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.3 } }) });
        const j = await r.json().catch(() => ({}));
        if (r.status === 404) { last = new Error('model yok'); continue; }
        if (!r.ok) throw new Error((j.error && j.error.message) || 'Gemini ' + r.status);
        const txt = ((j.candidates || [])[0] || {}).content.parts.map(p => p.text || '').join('');
        localStorage.setItem('hp-text-model', m);
        return JSON.parse(txt);
      } catch (e) { last = e; if (!/model yok/.test(e.message)) throw e; }
    }
    throw last || new Error('Model bulunamadı');
  }
  async function splitWithGemini(text) {
    const prompt = `Aşağıdaki metni Huzur Pınarı adlı İslami sosyal medya hesabı için bir gönderi görseline yerleştireceğim. Metni alanlara ayır ve JSON döndür.

KURALLAR:
- Metnin kelimelerini DEĞİŞTİRME, özetleme, kısaltma, yeni cümle ekleme. Yalnızca böl. Ayet, hadis ve alıntılar harfiyen korunur.
- Alanlar okuma sırasıyla birleşince metnin tamamını vermeli: ust → metin → vurgu → alt → kapanis.
- ust: varsa giriş/hitap kısmı (ör. "Efendimiz buyurdular ki;"). Yoksa boş.
- metin: ana kısım. vurgu: metnin en çarpıcı, 2-6 kelimelik devam parçası (fırça/etiket üstünde tek satır durur). alt: vurgudan sonraki kısım. kapanis: varsa son vurucu cümle.
- Her alanda uygun yerlere satır sonu (\\n) koy: satır başına 3-6 kelime, dengeli satırlar.
- metin, alt ve kapanis içinde en önemli 1-3 kelimeyi *yıldız* arasına al (vurgu alanında yıldız kullanma).
- kaynak: metinde geçen kaynak (ör. "Buhârî", "Bakara Sûresi, 286", kitap adı). Yoksa hadisse "Hadîs-i Şerif", ayetse boş bırak.
- arapca: metinde Arapça kısım varsa aynen.
- maddeler: metin numaralı/sıralı maddeler içeriyorsa her maddeyi ayrı satıra yaz (madde başındaki numara olmadan), madde içinde ilk kelimeyi *yıldız* arasına al. Yoksa boş.
- yt1..yt4: aynı konu için YouTube küçük resmine 4 kısa satırlık çarpıcı başlık (her biri 1-3 kelime, toplam en fazla 8 kelime, metnin anlamına sadık).
- tur: hadis | ayet | dua | soz | liste | kandil | cuma | kitap (en uygun olan).
- gorsel: Arka plan için İngilizce kısa görsel tarifi: konuya uygun huzurlu doğa/mimari sahnesi (gün batımı, dağlar, cami, fener, çiçek, yol...). İnsan, hayvan, yazı olmasın.
- "yaratmak" fiilini Allah dışında hiçbir şey için kullanma.

METİN:
${text}`;
    return geminiText(prompt, SPLIT_SCHEMA);
  }
  function splitSimple(text) {
    let t = text.trim().replace(/\r/g, ''); const out = {};
    const ar = t.match(/[؀-ۿ][؀-ۿ\sً-ْٰۡ]+/g); if (ar) { out.arapca = ar.join(' ').trim(); t = t.replace(/[؀-ۿ][؀-ۿ\sً-ْٰۡ]+/g, '').trim(); }
    let m = t.match(/\(([^()]{2,60})\)\s*$/) || t.match(/\n\s*[—–-]\s*([^\n]{2,60})$/);
    if (m) { out.kaynak = m[1].trim(); t = t.slice(0, m.index).trim(); }
    const items = t.split('\n').filter(l => /^\s*(\d+[.)-]|[•*-])\s+/.test(l));
    if (items.length >= 2) { out.maddeler = items.map(l => l.replace(/^\s*(\d+[.)-]|[•*-])\s+/, '').replace(/^(\S+)/, '*$1*')).join('\n'); t = t.split('\n').filter(l => !items.includes(l)).join(' ').trim(); }
    m = t.match(/^(.{5,90}?(buyurdu(lar)?( ki)?|şöyle (buyurdu|dedi)|der ki)[;:,]?)\s+/i);
    if (m) { out.ust = m[1]; t = t.slice(m[0].length).trim(); }
    const sents = t.split(/(?<=[.!?;])\s+/).filter(Boolean);
    if (sents.length >= 3) { out.metin = sents.slice(0, -1).join(' '); out.kapanis = sents[sents.length - 1]; }
    else if (sents.length === 2) { out.metin = sents[0]; out.kapanis = sents[1]; }
    else { const w = t.split(/\s+/); if (w.length > 8) { const k = Math.max(3, Math.min(6, Math.round(w.length / 3))); out.metin = w.slice(0, -k).join(' '); out.vurgu = w.slice(-k).join(' '); } else out.metin = t; }
    const all = text.toLocaleLowerCase('tr-TR');
    out.tur = out.maddeler ? 'liste' : /kandil/.test(all) ? 'kandil' : /cuma/.test(all) ? 'cuma' : /(buyurdu|hadis|resûlullah|resulullah|peygamber|efendimiz|buhârî|buhari|müslim)/.test(all) ? 'hadis'
      : (/(sûresi|suresi|ayet)/.test(all) || out.arapca) ? 'ayet' : /(\brabbim\b|rabbena|allah'ım|allahım|ya rab|\bdua\b)/.test(all) ? 'dua' : text.length > 320 ? 'kitap' : 'soz';
    if (!out.vurgu && out.metin) { // son kısa cümlecik vurgu olsun
      const cl = out.metin.split(/(?<=[,;:])\s+/);
      const last = cl[cl.length - 1] || '';
      if (cl.length >= 2 && last.split(/\s+/).length <= 6) { out.vurgu = last; out.metin = cl.slice(0, -1).join(' '); }
    }
    if (out.tur === 'hadis' && !out.kaynak) out.kaynak = 'Hadîs-i Şerif';
    const ws = (out.vurgu || out.metin || '').split(/\s+/).slice(0, 8); out.yt1 = ws.slice(0, 2).join(' '); out.yt2 = ws.slice(2, 4).join(' '); out.yt3 = ws.slice(4, 6).join(' '); out.yt4 = ws.slice(6, 8).join(' ');
    // satırları dengele
    const wrap = s => { if (!s || s.includes('\n')) return s; const w = s.split(/\s+/); if (w.length <= 5) return s; const per = Math.ceil(w.length / Math.ceil(w.length / 5)); const L = []; for (let i = 0; i < w.length; i += per) L.push(w.slice(i, i + per).join(' ')); return L.join('\n'); };
    ['metin', 'alt', 'kapanis'].forEach(k => out[k] = wrap(out[k]));
    return out;
  }
  $('#autoGo').onclick = async () => {
    const text = $('#autoText').value.trim(); if (!text) return toast('Önce metni yapıştır.');
    const st = $('#autoStatus'), btn = $('#autoGo'); btn.disabled = true;
    try {
      let f;
      if (V.getKey()) { st.textContent = 'Metin Gemini ile bölümlere ayrılıyor…'; try { f = await splitWithGemini(text); } catch (e) { st.textContent = 'Gemini bölemedi (' + e.message + '), basit yöntem kullanılıyor…'; } }
      if (!f) f = splitSimple(text);
      content = {}; AUTO_FIELDS.forEach(k => { if (f[k] && String(f[k]).trim()) content[k] = String(f[k]).replace(/\\n/g, '\n').trim(); });
      if (content.vurgu) content.vurgu = content.vurgu.replace(/\*/g, '');
      S.set('content', content).catch(() => { });
      $$('#contentForm [data-f]').forEach(el => el.value = content[el.dataset.f] || '');
      const tur = TYPE_TPL[f.tur] ? f.tur : 'soz';
      recommended = fmtKey === 'yt_thumb' ? ['yt_kalin', 'yt_altin', ...TYPE_TPL[tur]] : [...TYPE_TPL[tur]];
      autoBg = null;
      if ($('#autoBgAi').checked) {
        st.textContent = 'Konuya uygun arka plan üretiliyor… (10-40 sn)';
        try {
          const base = f.gorsel || AI_PRESETS[TYPE_SCENE[tur] || 0][1];
          const prompt = [base, AI_STYLES[0][1], 'no people, no humans, no animals, no faces', 'no text, no letters, no watermark', 'calm soft area in the center for overlay text'].join(', ');
          let src = $('#aiProvider').value === 'gemini' && V.getKey() ? await genGemini(prompt) : await genPollinations(prompt);
          autoBg = await downscaleSrc(src, 2048);
          aiImgs = [autoBg, ...aiImgs].slice(0, 8); S.set('aiImgs', aiImgs).catch(() => { }); renderAi();
        } catch (e) { st.textContent = 'Arka plan üretilemedi (' + e.message + '); hazır sahneler kullanılıyor.'; await new Promise(r => setTimeout(r, 1200)); }
      }
      st.textContent = 'Tasarım yerleştiriliyor…';
      await applyTemplate(recommended[0]);
      renderPreviews();
      if ($('#autoVoice').checked) {
        if (!V.getKey()) toast('Seslendirme için Gemini anahtarı gerekiyor (Ses sekmesi).');
        else {
          const vt = [content.ust, content.arapca ? '' : '', content.metin, content.vurgu, content.alt, content.kapanis, content.maddeler].filter(Boolean).join('\n').replace(/\*/g, '').replace(/\n+/g, ' ');
          $('#vText').value = vt; st.textContent = 'Seslendiriliyor…';
          try {
            const r = await V.speak({ text: vt, voice: $('#vVoice').value, style: $('#vStyle').value, speed: $('#vSpeed').value });
            await setVoice(V.pcmToWav(r.b64, r.rate), 'gemini');
            st.textContent = 'Video hazırlanıyor…';
            const img = await loadHTMLImage(exportURL('jpg', 0.95));
            lastVideo = await V.makeVideo({ image: img, audio: voice.buffer, motion: $('#vMotion').value, onProgress: p => { st.textContent = `Video hazırlanıyor… %${Math.round(p * 100)}`; } });
            const v = $('#vPreview'); v.src = URL.createObjectURL(lastVideo); v.style.display = ''; $('#vVideoBtns').style.display = '';
          } catch (e) { toast('Seslendirme olmadı: ' + e.message, 4000); }
        }
      }
      st.textContent = `Hazır: “${HPTemplates.find(t => t.id === recommended[0]).name}” uygulandı. Önerilen diğer şablonlar aşağıda; dokunarak değiştirebilir, ✦ Alternatif ile renk deneyebilirsin.` + (lastVideo && $('#autoVoice').checked ? ' Video Ses sekmesinde.' : '');
    } catch (e) { st.textContent = 'Olmadı: ' + e.message; }
    finally { btn.disabled = false; }
  };

  // ---------- Metin ekle ----------
  const addText = (...a) => exclusive(() => addTextRaw(...a));
  async function addTextRaw(raw, o, tab = true) {
    const ctx = makeCtx();
    await ensureFonts([o.fontFamily || brand.font]);
    const t = ctx.text(raw, { fill: inkColor(), originY: 'center', left: W / 2, top: H / 2, width: box().w * 0.9, ...o });
    canvas.add(t); ensureDeco(t); canvas.setActiveObject(t); canvas.requestRenderAll(); if (tab) openTab('secili');
    return t;
  }
  $$('.add-text').forEach(b => b.onclick = () => {
    const u = unit();
    const K = {
      h1: ['Başlık', { fontFamily: 'Merriweather', fontSize: 72 * u, fontWeight: 900, name: 'Başlık' }],
      h2: ['Alt başlık', { fontFamily: 'Merriweather', fontSize: 48 * u, fontWeight: 700, name: 'Alt başlık' }],
      p: ['Buraya metninizi yazın. *Vurgulamak istediğiniz* kısmı yıldız arasına alın.', { fontFamily: 'Merriweather', fontSize: 36 * u, fontWeight: 700, lineHeight: 1.3, width: box().w * 0.85, name: 'Metin' }],
      ar: ['بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ', { fontFamily: 'Amiri', fontSize: 64 * u, direction: 'rtl', lineHeight: 1.5, name: 'Arapça' }],
      src: ['Kaynak', { fontFamily: 'Merriweather', fontSize: 28 * u, fontWeight: 700, fontStyle: 'italic', fill: bgIsLight() ? '#7a1a22' : '#e9b44a', name: 'Kaynak' }],
    }[b.dataset.kind];
    addText(K[0], K[1]);
  });
  (() => {
    const box_ = document.createElement('div'); box_.innerHTML = `<h4>Hazır vurgulu yazılar</h4><div class="stack" id="quickDeco">
      <button data-q="firca|#7a1a22|#fff1c9">Bordo fırça üstünde yazı</button>
      <button data-q="firca|#f6e7c4|#7a1a22">Krem fırça üstünde yazı</button>
      <button data-q="etiket|#f3c64e|#0f2e2a">Altın Osmanlı etiket</button>
      <button data-q="etiket|#7a1a22|#fff1c9">Bordo Osmanlı etiket</button>
      <button data-q="hap|#0f3d36|#fff1c9">Yeşil hap</button>
      <button data-q="kartus|#fbf4e4|#0f2e2a">Krem kartuş kutu</button>
      <button data-q="kutu|#000000|#ffffff">Yumuşak koyu kutu</button>
      <button data-q="firca|#ffd21f|#111111">YouTube sarı fırça</button>
      <button data-q="serit|#c0141a|#ffffff">Bölüm numarası şeridi</button></div>`;
    $('section[data-tab=metin]').appendChild(box_);
    $('#quickDeco').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const [style, color, fill] = b.dataset.q.split('|'); const u = unit();
      const yt = style === 'serit' || color === '#ffd21f';
      addText(style === 'serit' ? '195' : style === 'kartus' ? 'Kartuş içinde\nbirkaç satır yazı' : 'Vurgulu yazı', { fontFamily: yt ? 'Montserrat' : 'Merriweather', fontWeight: 900, fontStyle: style === 'firca' || style === 'etiket' ? 'italic' : 'normal', fontSize: (style === 'kartus' ? 40 : 52) * u, fill, lineHeight: 1.15, deco: { style, color }, name: DECO.STYLES[style].name });
    };
  })();

  // ---------- Öğeler ----------
  const SHAPES = [
    ['div', 'Altın ayraç', '<line x1="2" y1="17" x2="12" y2="17" stroke-width="2"/><line x1="22" y1="17" x2="32" y2="17" stroke-width="2"/><polygon points="17,11 21,17 17,23 13,17"/>'],
    ['divlale', 'Laleli ayraç', '<line x1="2" y1="20" x2="11" y2="20" stroke-width="2"/><line x1="23" y1="20" x2="32" y2="20" stroke-width="2"/><path d="M17 8c3 3 4 7 2 11h-4c-2-4-1-8 2-11z"/>'],
    ['lale', 'Lale süsü', '<path d="M17 3c4 4 6 9 4 15h-8c-2-6 0-11 4-15zM11 18c-6-2-7-7-4-11 1 5 2 8 4 11zM23 18c6-2 7-7 4-11-1 5-2 8-4 11zM16 18h2v12h-2z"/>'],
    ['kartus', 'Kartuş çerçeve', '<path d="M8 6h7l2-3 2 3h7l3 3v16l-3 3h-7l-2 3-2-3H8l-3-3V9z" fill="none" stroke-width="2"/>'],
    ['cami', 'Cami silueti', '<path d="M2 30h30v-4H2zM9 26V16a8 8 0 0116 0v10zM5 26V8l1-4 1 4v18zM27 26V8l1-4 1 4v18z"/>'],
    ['hilal', 'Hilal', '<path d="M20 4a13 13 0 100 26 10 10 0 010-26z"/>'],
    ['fener', 'Fener', '<path d="M17 2v6M12 8h10l-2 4h-6zM12 12h10l3 6v8l-3 4H12l-3-4v-8z"/>'],
    ['star', 'Sekiz köşe yıldız', '<polygon points="' + starPoints(13).map(p => `${(p.x + 17).toFixed(1)},${(p.y + 17).toFixed(1)}`).join(' ') + '"/>'],
    ['arch', 'Kemer (mihrap)', '<path d="M7 31V15C7 9 12 5 17 3c5 2 10 6 10 12v16z"/>'],
    ['frame', 'İnce çerçeve', '<rect x="5" y="5" width="24" height="24" rx="4" fill="none" stroke-width="3"/>'],
    ['round', 'Yuvarlak kutu', '<rect x="4" y="8" width="26" height="18" rx="6"/>'],
    ['circle', 'Daire', '<circle cx="17" cy="17" r="12"/>'],
    ['line', 'Çizgi', '<line x1="4" y1="17" x2="30" y2="17" stroke-width="3"/>'],
    ['num', 'Numara rozeti', '<polygon points="12,3 22,3 31,12 31,22 22,31 12,31 3,22 3,12"/>'],
    ['site', 'Site hapı', '<rect x="2" y="11" width="30" height="12" rx="6"/>'],
  ];
  $('#shapeGrid').innerHTML = SHAPES.map(([k, n, svg]) => `<button data-shape="${k}"><svg viewBox="0 0 34 34">${svg}</svg>${n}</button>`).join('');
  $('#shapeGrid').onclick = X(async e => {
    const b = e.target.closest('button'); if (!b) return;
    const u = unit(), s = 300 * u, fill = brand.colors[0], acc = '#e9b44a', bx = box();
    const base = { left: W / 2, top: H / 2, originX: 'center', originY: 'center' };
    let o;
    switch (b.dataset.shape) {
      case 'div': o = DECO.divider(bx.w * 0.6, null, u); o.set(base); break;
      case 'divlale': o = DECO.divider(bx.w * 0.6, null, u, 'lale'); o.set(base); break;
      case 'lale': o = DECO.tulip(90 * u); o.set(base); break;
      case 'kartus': o = DECO.cartoucheFrame(bx.w * 0.92, bx.h * 0.8); o.set(base); break;
      case 'cami': o = new fabric.Path(BG.mosquePath(), { fill: '#0b1a1a', name: 'Cami silueti' }); o.scaleToWidth(W); o.set({ originX: 'center', originY: 'bottom', left: W / 2, top: H }); break;
      case 'hilal': o = new fabric.Path(BG.CRESCENT, { fill: '#f6e7b4', name: 'Hilal', shadow: new fabric.Shadow({ color: 'rgba(246,231,180,.7)', blur: 40 * u }) }); o.scaleToHeight(220 * u); o.set(base); break;
      case 'fener': {
        const body = new fabric.Path(BG.LANTERN, { fill: DECO.gold(160), stroke: '#5c3604', strokeWidth: 1.2 });
        const glow = new fabric.Rect({ left: 36, top: 74, width: 28, height: 42, fill: 'rgba(255,240,200,.95)' });
        const halo = new fabric.Circle({ left: 50, top: 95, radius: 90, originX: 'center', originY: 'center', fill: new fabric.Gradient({ type: 'radial', coords: { x1: 90, y1: 90, r1: 0, x2: 90, y2: 90, r2: 90 }, colorStops: [{ offset: 0, color: 'rgba(255,200,110,.6)' }, { offset: 1, color: 'rgba(255,200,110,0)' }] }) });
        o = new fabric.Group([halo, body, glow], { name: 'Fener' }); o.scaleToHeight(420 * u); o.set({ ...base, top: H * 0.3 }); break;
      }
      case 'star': o = new fabric.Polygon(starPoints(s / 2), { ...base, fill: acc, name: 'Yıldız' }); break;
      case 'arch': o = new fabric.Path('M0 400 L0 170 C0 80 90 22 150 0 C210 22 300 80 300 170 L300 400 Z', { fill, name: 'Kemer' }); o.scaleToHeight(s * 1.6); o.set(base); break;
      case 'frame': o = new fabric.Rect({ ...base, width: bx.w + 60 * u, height: bx.h + 60 * u, rx: 24 * u, ry: 24 * u, fill: 'transparent', stroke: acc, strokeWidth: 4 * u, name: 'Çerçeve' }); break;
      case 'round': o = new fabric.Rect({ ...base, width: s * 1.3, height: s, rx: 28 * u, ry: 28 * u, fill, name: 'Yuvarlak kutu' }); break;
      case 'circle': o = new fabric.Circle({ ...base, radius: s / 2, fill, name: 'Daire' }); break;
      case 'line': o = new fabric.Line([0, 0, s, 0], { ...base, stroke: acc, strokeWidth: 4 * u, strokeLineCap: 'round', name: 'Çizgi' }); break;
      case 'num': return addTextRaw('1.', { fontFamily: 'Merriweather', fontWeight: 900, fontStyle: 'italic', fontSize: 50 * u, fill: '#fff1c9', name: 'Numara', deco: { style: 'rozet', color: '#0f3d36' } });
      case 'site': return addTextRaw(brand.site || 'huzurpinari.com', { fontFamily: 'Merriweather', fontWeight: 700, fontSize: 34 * u, fill: '#fff6dc', name: 'Site hapı', deco: { style: 'hap', color: brand.pill || '#0f3d36' } });
    }
    if (!o) return;
    canvas.add(o);
    if (b.dataset.shape === 'kartus') canvas.moveTo(o, canvas.getObjects().filter(isBgPart).length);
    canvas.setActiveObject(o); canvas.requestRenderAll(); openTab('secili');
  });

  // ---------- Görseller & yapay zekâ ----------
  function renderRecent() { $('#recentImgs').innerHTML = recent.map((src, i) => `<img src="${src}" data-i="${i}" alt="">`).join(''); }
  async function addImage(src) {
    const img = await fabricImg(src); const b = box();
    img.scaleToWidth(Math.min(b.w * 0.6, img.width)); if (img.getScaledHeight() > b.h * 0.8) img.scaleToHeight(b.h * 0.8);
    img.set({ left: W / 2, top: H / 2, originX: 'center', originY: 'center', name: 'Görsel' });
    canvas.add(img); canvas.setActiveObject(img); canvas.requestRenderAll(); openTab('secili');
  }
  $('#imgFile').onchange = async e => {
    for (const f of e.target.files) { const src = await downscale(f); recent = [src, ...recent.filter(x => x !== src)].slice(0, 9); await addImage(src); }
    S.set('recentImgs', recent).catch(() => { }); renderRecent(); e.target.value = '';
  };
  $('#recentImgs').onclick = e => { const i = e.target.dataset.i; if (i != null) addImage(recent[i]); };

  const AI_PRESETS = [
    ['Ağaç ve bank', 'golden hour sunset over misty mountain valley, old wooden bench under a big leafy tree on the left, stone path, warm soft light, photorealistic'],
    ['Dağda gün doğumu', 'sunrise over layered misty mountains, sea of clouds, golden light rays, dramatic warm sky, photorealistic landscape'],
    ['Gece, hilal, fener', 'night sky with thin crescent moon and soft clouds, ornate Ottoman brass lantern glowing, hanging from a carved stone arch on the left edge, magical atmosphere'],
    ['Cami ve gün batımı', 'grand Ottoman mosque with many domes and slender minarets at fiery orange sunset, dramatic clouds, glowing windows, trees in foreground'],
    ['Bahar çiçekleri', 'pink apple blossom branches in soft focus on the left, bright pastel morning sky, dreamy bokeh, spring'],
    ['Toprak yol', 'winding dirt path through green meadow, wooden fence, big tree, wildflowers, sunrise over rolling hills'],
    ['Kurumuş ve yeşeren', 'withered dry plant on cracked soil on the left, fresh white lily blooming in sunlight on the right, glowing light arrow of hope between them, dramatic contrast'],
    ['Bordo İslami desen', 'deep maroon velvet background, gold Islamic geometric star pattern in the corners, luxurious ornate, soft vignette'],
    ['Krem tezhip', 'cream parchment background with ornate Ottoman illumination border, red tulips and green leaves in corners, gold lines, elegant'],
    ['Kitap ve tesbih', 'old ornate red leather book and wooden prayer beads on marble table, soft window light, mosque silhouette in morning mist behind'],
    ['Şelale ve orman', 'serene waterfall in lush green forest, soft morning light, mist, peaceful'],
    ['Çöl ve hurma', 'golden desert dunes with date palm trees at sunset, warm glow, calm'],
  ];
  const AI_STYLES = [['Gerçekçi', 'photorealistic, high detail, natural light'], ['Sinematik', 'cinematic lighting, dramatic, high contrast, ultra detailed'], ['Suluboya', 'soft watercolor painting, paper texture, pastel'], ['Yağlı boya', 'classical oil painting, rich brush strokes'], ['Minyatür', 'Ottoman miniature painting style, gold details'], ['Sade', 'minimal, soft gradients, lots of negative space']];
  let aiPreset = null, aiStyle = 0;
  $('#aiPresets').innerHTML = AI_PRESETS.map(([n], i) => `<button data-i="${i}">${n}</button>`).join('');
  $('#aiStyles').innerHTML = AI_STYLES.map(([n], i) => `<button data-i="${i}" class="${i === 0 ? 'on' : ''}">${n}</button>`).join('');
  $('#aiPresets').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; aiPreset = aiPreset === i ? null : i; $$('#aiPresets button').forEach(x => x.classList.toggle('on', +x.dataset.i === aiPreset)); };
  $('#aiStyles').onclick = e => { const b = e.target.closest('button'); if (!b) return; aiStyle = +b.dataset.i; $$('#aiStyles button').forEach(x => x.classList.toggle('on', +x.dataset.i === aiStyle)); };
  $('#aiProvider').value = localStorage.getItem('hp-ai-provider') || 'pollinations';
  const syncProv = () => { $('#aiGeminiBox').style.display = $('#aiProvider').value === 'gemini' ? '' : 'none'; localStorage.setItem('hp-ai-provider', $('#aiProvider').value); };
  $('#aiProvider').onchange = syncProv; syncProv();
  $('#aiModel').value = localStorage.getItem('hp-ai-model') || 'gemini-3.1-flash-lite-image';
  $('#aiModel').onchange = () => localStorage.setItem('hp-ai-model', $('#aiModel').value);
  $$('.gkey').forEach(i => { i.value = V.getKey(); i.addEventListener('input', () => { V.setKey(i.value); $$('.gkey').forEach(x => x !== i && (x.value = i.value)); }); });

  function aiPrompt() {
    const parts = [];
    if (aiPreset != null) parts.push(AI_PRESETS[aiPreset][1]);
    const user = $('#aiPrompt').value.trim(); if (user) parts.push(user);
    if (!parts.length) parts.push(AI_PRESETS[1][1]);
    parts.push(AI_STYLES[aiStyle][1]);
    if ($('#aiNoFig').checked) parts.push('no people, no humans, no animals, no faces');
    if ($('#aiNoText').checked) parts.push('no text, no letters, no watermark, no logo');
    if ($('#aiSpace').checked) parts.push('clean calm empty area in the center for overlay text');
    return parts.join(', ');
  }
  const aspectStr = () => { const r = W / H, opts = [['1:1', 1], ['4:5', 0.8], ['3:4', 0.75], ['9:16', 0.5625], ['16:9', 1.778], ['4:3', 1.333]]; return opts.sort((a, b) => Math.abs(a[1] - r) - Math.abs(b[1] - r))[0][0]; };
  async function genPollinations(prompt) {
    const L = 1280, w = W >= H ? L : Math.round(L * W / H / 16) * 16, h = W >= H ? Math.round(L * H / W / 16) * 16 : L;
    const seed = Math.floor(Math.random() * 1e6);
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${w}&height=${h}&seed=${seed}&nologo=true&enhance=true&model=flux`;
    const r = await fetch(url); if (!r.ok) throw new Error(r.status === 429 ? 'Çok sık istek: 15-20 saniye bekleyip tekrar dene.' : 'Pollinations hatası ' + r.status);
    return blobToURL(await r.blob());
  }
  async function genGemini(prompt) {
    const key = V.getKey(); if (!key) throw new Error('Gemini API anahtarını gir.');
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${$('#aiModel').value}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: aspectStr() } } })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || 'Gemini hatası ' + r.status);
    const part = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).find(p => p.inlineData || p.inline_data);
    if (!part) throw new Error('Görsel dönmedi; metni değiştirip tekrar dene.');
    const d = part.inlineData || part.inline_data; return `data:${d.mimeType || d.mime_type};base64,${d.data}`;
  }
  function renderAi() {
    $('#aiResults').innerHTML = aiImgs.map((src, i) => `<div class="gen"><img src="${src}" alt=""><div><button data-a="bg" data-i="${i}">Arka plan</button><button data-a="add" data-i="${i}">Öğe</button></div></div>`).join('');
  }
  $('#aiResults').onclick = X(async e => {
    const b = e.target.closest('button'); if (!b) return; const src = aiImgs[+b.dataset.i];
    if (b.dataset.a === 'bg') { await setBgImage(src, {}); if (!byName('__bgov')) setOverlay('#000000', 'duz', 0.25); syncBgUI(); snap(); toast('Arka plan yapıldı. Okunurluk katmanını Arka plan sekmesinden ayarlayabilirsin.'); }
    else addImage(src);
  });
  $('#aiGo').onclick = async () => {
    const btn = $('#aiGo'); btn.disabled = true; const st = $('#aiStatus');
    st.textContent = 'Görsel üretiliyor… (10-40 saniye sürebilir)';
    try {
      const prompt = aiPrompt();
      let src = $('#aiProvider').value === 'gemini' ? await genGemini(prompt) : await genPollinations(prompt);
      src = await downscaleSrc(src, 2048);
      aiImgs = [src, ...aiImgs].slice(0, 8); S.set('aiImgs', aiImgs).catch(() => { }); renderAi();
      st.textContent = 'Hazır. “Arka plan” ile tasarıma yerleştir.';
    } catch (e) { st.textContent = 'Olmadı: ' + e.message; }
    finally { btn.disabled = false; }
  };

  // ---------- Arka plan paneli ----------
  const sceneThumbs = {};
  const byNameM = n => main.getObjects().find(o => o.name === n);
  function renderScenes() {
    const cur = byNameM('__bgimg'), curId = cur && cur.hp && cur.hp.scene;
    $('#sceneGrid').innerHTML = Object.entries(BG.SCENES).map(([id, sc]) => {
      if (!sceneThumbs[id]) sceneThumbs[id] = BG.renderScene(id, 540, 540, 1, 1 / 3).toDataURL('image/jpeg', 0.8);
      return `<button data-id="${id}" class="${curId === id ? 'on' : ''}"><img src="${sceneThumbs[id]}" alt=""><span>${sc.name}</span></button>`;
    }).join('');
  }
  $('#sceneGrid').onclick = X(async e => { const b = e.target.closest('button'); if (!b) return; await setScene(b.dataset.id, 1); renderScenes(); snap(); });
  $('#sceneShuffle').onclick = X(async () => { const img = byName('__bgimg'); if (!img || !img.hp || !img.hp.scene) return toast('Önce bir hazır sahne seç.'); await setScene(img.hp.scene, (img.hp.seed || 1) + 1); snap(); });
  $('#patGrid').innerHTML = `<button data-id="" title="Desen yok">Yok</button>` + BG.PATTERNS.ids().map(id => `<button data-id="${id}" title="${BG.PATTERNS[id].name}" style="background-image:url('data:image/svg+xml;charset=utf-8,${encodeURIComponent(BG.PATTERNS.svgOf(id, '#e9b44a'))}')"></button>`).join('');
  const patNow = () => { const p = byNameM('__bgpat'); return p && p.hp; };
  $('#patGrid').onclick = X(async e => { const b = e.target.closest('button'); if (!b) return; await setPattern(b.dataset.id, $('#patColor').value, +$('#patOp').value, +$('#patScale').value); syncBgUI(); snap(); });
  const patUpd = debounce(X(async () => { const p = patNow(); if (p) { await setPattern(p.id, $('#patColor').value, +$('#patOp').value, +$('#patScale').value); snap(); } }), 150);
  ['#patColor', '#patOp', '#patScale'].forEach(s => $(s).addEventListener('input', patUpd));
  $('#gradGrid').innerHTML = GRADS.map(([a, b, ang], i) => `<button data-i="${i}" style="background:${ang === 'radial' ? `radial-gradient(circle,${a},${b})` : `linear-gradient(${ang}deg,${a},${b})`}"></button>`).join('');
  $('#gradGrid').onclick = X(e => { const i = e.target.dataset.i; if (i == null) return; const [a, b, ang] = GRADS[i]; removeBgImage(); setBgGradient(a, b, ang); $('#g1').value = a; $('#g2').value = b; snap(); });
  $('#gApply').onclick = X(() => { const a = $('#gAngle').value; removeBgImage(); setBgGradient($('#g1').value, $('#g2').value, a === 'radial' ? 'radial' : +a); snap(); });
  $('#bgColor').oninput = X(e => { removeBgImage(); setBgColor(e.target.value); });
  $('#bgColor').onchange = snap;
  $('#bgFile').onchange = X(async e => { const f = e.target.files[0]; if (!f) return; await setBgImage(await downscale(f, 2560), {}); if (!byName('__bgov')) setOverlay('#000000', 'duz', 0.3); syncBgUI(); snap(); e.target.value = ''; });
  $('#bgBlur').oninput = X(e => setBlur(+e.target.value)); $('#bgBlur').onchange = snap;
  $('#bgImgRemove').onclick = X(() => { removeBgImage(); snap(); renderScenes(); });
  const ovUpd = X(() => { setOverlay($('#ovColor').value, $('#ovMode').value, +$('#ovAmt').value); });
  ['#ovColor', '#ovMode'].forEach(s => $(s).onchange = () => { ovUpd(); snap(); });
  $('#ovAmt').oninput = ovUpd; $('#ovAmt').onchange = snap;
  function syncBgUI() {
    const ov = byNameM('__bgov'), p = patNow(), img = byNameM('__bgimg');
    if (ov && ov.hp) { $('#ovColor').value = ov.hp.color; $('#ovMode').value = ov.hp.mode; $('#ovAmt').value = ov.hp.amt; } else $('#ovAmt').value = 0;
    if (p) { $('#patColor').value = hexOf(p.color, '#e9b44a'); $('#patOp').value = p.op; $('#patScale').value = p.scale; }
    $$('#patGrid button').forEach(b => b.classList.toggle('on', (p ? p.id : '') === b.dataset.id));
    $('#bgBlur').value = (img && img.hp && img.hp.blur) || 0;
  }

  // ---------- Alternatif (renk + arka plan) ----------
  let palIdx = 0;
  $('#altBtn').onclick = X(async () => {
    const img = byName('__bgimg'), photo = img && !(img.hp && img.hp.scene);
    let list = BG.PALETTES; if (photo) list = list.filter(p => p.ink === '#ffffff');
    const p = list[palIdx++ % list.length];
    lock = true;
    if (!photo) {
      if (p.scene) { await setScene(p.scene, 1 + Math.floor(Math.random() * 50)); await setPattern(null); }
      else { removeBgImage(); setBgGradient(p.bg[0], p.bg[1], p.bg[2]); await setPattern(p.pat, p.accent, p.po || 0.08); }
      setOverlay('#fff8ea', 'merkez', p.haze || 0);
    }
    for (const o of userObjects()) {
      const role = o.hp && o.hp.role;
      if (isText(o)) {
        if (o.hp && (o.hp.deco || o.hp.gold)) continue;
        const r = role || 'ink';
        if (r === 'ink') o.set('fill', p.ink); else if (r === 'accent') o.set('fill', p.accent); else if (r === 'soft') o.set('fill', p.soft);
        if (o.hp && typeof o.hp.em === 'string') o.hp.em = p.accent;
        if (o.hp && rawOf(o).includes('*')) applyRich(o);
      } else if (role === 'accent' || role === 'frame' || o.type === 'line') {
        if (o.stroke) o.set('stroke', p.accent); if (o.fill && o.fill !== 'transparent' && typeof o.fill === 'string') o.set('fill', p.accent);
      }
    }
    if (userObjects().some(o => o.hp && o.hp.brand)) await buildBrand();
    lock = false; main.requestRenderAll(); syncBgUI(); snap();
    toast(`Alternatif: ${p.name}`);
  });

  // ---------- Marka paneli ----------
  $('#bFont').innerHTML = FONTS.map(f => `<option>${f}</option>`).join('');
  $('#bColors').innerHTML = brand.colors.map((c, i) => `<input type="color" data-i="${i}" value="${c}">`).join('');
  if (!$('#bColorMode')) {
    const l = document.createElement('label'); l.className = 'row';
    l.innerHTML = 'Yazı rengi (sade) <select id="bColorMode"><option value="auto">Otomatik</option><option value="light">Açık</option><option value="dark">Koyu</option></select>';
    $('#bPos').closest('label').after(l);
  }
  function fillBrandForm() {
    $('#bName').value = brand.name; $('#bSite').value = brand.site; $('#bHandle').value = brand.handle;
    $('#bShowName').checked = brand.showName; $('#bShowSite').checked = brand.showSite; $('#bShowHandle').checked = brand.showHandle;
    $('#bPos').value = brand.pos; $('#bScale').value = brand.scale; $('#bFont').value = brand.font; $('#bAuto').checked = brand.auto; $('#bColorMode').value = brand.colorMode;
    $('#bStyle').value = brand.style; $('#bPill').value = brand.pill;
    $('#logoPrev').innerHTML = brand.logo ? `<img src="${brand.logo}" alt="">` : 'Logo yok';
  }
  const saveBrand = debounce(() => S.set('brand', brand).catch(() => toast('Marka kaydedilemedi')), 300);
  const brandLive = debounce(X(async () => { if (userObjects().some(o => o.hp && o.hp.brand)) { await buildBrand(); snap(); } schedulePreviews(); }), 350);
  const bind = (id, key, prop = 'value', live = true) => $(id).addEventListener(prop === 'checked' ? 'change' : 'input', e => {
    let v = e.target[prop]; if (key === 'scale') v = +v; brand[key] = v; saveBrand(); if (live) brandLive();
  });
  bind('#bName', 'name'); bind('#bSite', 'site'); bind('#bHandle', 'handle');
  bind('#bShowName', 'showName', 'checked'); bind('#bShowSite', 'showSite', 'checked'); bind('#bShowHandle', 'showHandle', 'checked');
  bind('#bPos', 'pos'); bind('#bScale', 'scale'); bind('#bFont', 'font'); bind('#bAuto', 'auto', 'checked', false); bind('#bColorMode', 'colorMode');
  bind('#bPill', 'pill');
  $('#bStyle').addEventListener('change', () => { brand.style = $('#bStyle').value; saveBrand(); brandLive(); });
  $('#bColors').oninput = e => { const i = e.target.dataset.i; if (i == null) return; brand.colors[i] = e.target.value; saveBrand(); };
  $('#logoFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; brand.logo = await downscale(f, 600, true); saveBrand(); fillBrandForm(); brandLive(); e.target.value = ''; };
  $('#logoDel').onclick = () => { brand.logo = null; saveBrand(); fillBrandForm(); brandLive(); };
  $('#brandAdd').onclick = X(async () => { await buildBrand(); snap(); toast('Marka eklendi'); });

  // ---------- Seçili öğe paneli ----------
  const swatchRow = p => `<div class="swatches">${[...new Set([...brand.colors, '#ffffff', '#0f2e2a', '#7a1a22', '#e9b44a', '#000000'])].map(c => `<button type="button" data-sw="${p}" data-c="${c}" style="background:${c}" title="${c}"></button>`).join('')}</div>`;
  const row = (label, inner) => `<label class="row"><span>${label}</span>${inner}</label>`;
  const rng = (p, min, max, step, val) => `<input type="range" data-p="${p}" min="${min}" max="${max}" step="${step}" value="${val}">`;
  const col = (p, val) => `<input type="color" data-p="${p}" value="${hexOf(val)}">`;
  function syncTextArea(o) { const ta = $('#props textarea[data-p=text]'); if (ta && main.getActiveObject() === o && document.activeElement !== ta) ta.value = rawOf(o); }

  function renderProps() {
    const el = $('#props'); const o = main.getActiveObject();
    if (!o) { el.innerHTML = '<p class="hint">Düzenlemek için tuvalde bir öğeye dokun.</p>'; return; }
    const u = unit(); let h = '<div class="props">';
    if (isText(o)) {
      const ar = ARABIC.has(o.fontFamily), dc = o.hp && o.hp.deco;
      h += `<textarea data-p="text" dir="auto">${esc(rawOf(o))}</textarea><p class="hint">Vurgu için kelimeleri <b>*yıldız*</b> arasına al.</p>`;
      h += `<div class="presets"><button type="button" data-preset="sade">Sade</button><button type="button" data-preset="kontur">Konturlu</button><button type="button" data-preset="altin">Altın yaldız</button><button type="button" data-preset="golge">Gölgeli</button><button type="button" data-preset="parlak">Parlak</button></div>`;
      h += row('Font', `<select data-p="fontFamily">${FONTS.map(f => `<option ${f === o.fontFamily ? 'selected' : ''}>${f}</option>`).join('')}</select>`);
      h += row('Boyut', `<input type="number" data-p="fontSize" min="6" max="800" value="${Math.round(o.fontSize * (o.scaleY || 1))}">`);
      h += row('Renk', col('fill', typeof o.fill === 'string' ? o.fill : '#ffd84a')) + swatchRow('fill');
      h += row('Vurgu rengi', col('em', (o.hp && (typeof o.hp.em === 'string' ? o.hp.em : o.hp.em && o.hp.em.fill)) || '#7a1a22')) + swatchRow('em');
      h += row('Kalınlık', `<select data-p="fontWeight">${[400, 500, 600, 700, 800, 900].map(w => `<option ${+o.fontWeight === w || (o.fontWeight === 'bold' && w === 700) ? 'selected' : ''}>${w}</option>`).join('')}</select>`);
      h += row('Hizalama', `<div class="seg">${[['left', 'Sol'], ['center', 'Orta'], ['right', 'Sağ'], ['justify', 'İki yana']].map(([v, l]) => `<button type="button" data-set="textAlign" data-v="${v}" class="${o.textAlign === v ? 'on' : ''}">${l}</button>`).join('')}</div>`);
      h += row('Stil', `<div class="seg"><button type="button" data-toggle="italic" class="${o.fontStyle === 'italic' ? 'on' : ''}"><i>İtalik</i></button><button type="button" data-toggle="upper">BÜYÜK</button><button type="button" data-toggle="rtl" class="${o.direction === 'rtl' ? 'on' : ''}">Sağdan sola</button></div>`);
      h += row('Satır aralığı', rng('lineHeight', 0.7, 2.5, 0.05, o.lineHeight));
      h += row('Harf aralığı', rng('charSpacing', -100, 800, 10, o.charSpacing));
      if (ar && o.charSpacing) h += '<p class="hint">Arapça metinde harf aralığı harfleri ayırır; 0 bırakmanı öneririm.</p>';
      h += '<div class="grp"><h4 style="margin-top:4px">Arka vurgu</h4>';
      h += `<select data-deco="style"><option value="">Yok</option>${Object.entries(DECO.STYLES).map(([k, s]) => `<option value="${k}" ${dc && dc.style === k ? 'selected' : ''}>${s.name}</option>`).join('')}</select>`;
      if (dc) {
        h += `<div class="deco-sw" style="margin:8px 0">${[...new Set([...DECO.STYLES[dc.style].colors, ...brand.colors])].map(c => `<button type="button" data-dc="${c}" class="${dc.color === c ? 'on' : ''}" style="background:${c}"></button>`).join('')}<input type="color" data-deco="color" value="${hexOf(dc.color)}"></div>`;
        h += row('Genişlik', `<input type="range" data-deco="pad" min="0.4" max="2.5" step="0.05" value="${dc.pad || 1}">`);
        if (dc.style === 'firca') h += `<button type="button" class="ghost sm" data-deco-act="seed">Başka fırça izi</button>`;
      }
      h += '</div>';
      h += '<div class="grp">' + row('Kontur', col('stroke', o.stroke || '#000000') + rng('strokeWidth', 0, 30 * u, 0.5 * u, o.strokeWidth && o.stroke ? o.strokeWidth : 0));
      h += row('Gölge', `<input type="checkbox" data-toggle="shadow" ${o.shadow ? 'checked' : ''}>`);
      h += row('Satır zemini', col('textBackgroundColor', o.textBackgroundColor || '#e9b44a') + `<button type="button" class="ghost sm" data-clear="textBackgroundColor">Yok</button>`) + '</div>';
    } else if (o.type === 'image') {
      h += row('Köşe yuvarlat', rng('round', 0, 1, 0.05, (o.hp && o.hp.round) || 0));
      h += `<div class="btns"><button type="button" data-act="asBg">Arka plan yap</button><button type="button" data-act="flipX">Yatay çevir</button></div>`;
    } else if (o.type === 'group' && o.hp && o.hp.brand) {
      h += '<p class="hint">Marka öğesi. İçeriği ve konumu Marka sekmesinden değişir; buradan da sürükleyebilirsin.</p>';
    } else if (o.type !== 'activeSelection' && o.type !== 'group') {
      if (o.type !== 'line') h += row('Dolgu', col('fill', typeof o.fill === 'string' ? o.fill : '#e9b44a') + `<button type="button" class="ghost sm" data-clear="fill">Yok</button>`) + swatchRow('fill');
      h += row('Kenar', col('stroke', o.stroke || '#e9b44a') + rng('strokeWidth', 0, 40 * u, 0.5 * u, o.stroke ? o.strokeWidth : 0));
      if (o.type === 'rect') h += row('Köşe', rng('rx', 0, Math.min(o.width, o.height) / 2, 1, o.rx || 0));
    }
    h += '<div class="grp">' + row('Saydamlık', rng('opacity', 0.05, 1, 0.05, o.opacity)) + '</div>';
    const locked = !!o.lockMovementX;
    h += `<div class="btns">
      <button type="button" data-act="front">Öne</button><button type="button" data-act="back">Arkaya</button>
      <button type="button" data-act="cx">Yatay ortala</button><button type="button" data-act="cy">Dikey ortala</button>
      <button type="button" data-act="dup">Kopyala</button><button type="button" data-act="lock">${locked ? 'Kilidi aç' : 'Kilitle'}</button>
      <button type="button" data-act="del" style="color:#c0392b">Sil</button></div></div>`;
    el.innerHTML = h;
  }
  function textPreset(o, p) {
    const fs = o.fontSize, u = unit();
    o.hp = { ...(o.hp || {}), gold: false };
    o.set({ stroke: null, strokeWidth: 0, shadow: null });
    if (p === 'kontur') o.set({ stroke: '#000000', strokeWidth: fs * 0.06, paintFirst: 'stroke', shadow: new fabric.Shadow({ color: 'rgba(0,0,0,.6)', blur: 18 * u, offsetY: 6 * u }), fill: typeof o.fill === 'string' ? o.fill : '#ffffff' });
    if (p === 'altin') { o.hp.gold = true; o.set({ stroke: '#5c3604', strokeWidth: fs * 0.03, paintFirst: 'stroke', shadow: new fabric.Shadow({ color: 'rgba(0,0,0,.55)', blur: 16 * u, offsetY: 5 * u }) }); }
    if (p === 'golge') o.set({ shadow: new fabric.Shadow({ color: 'rgba(0,0,0,.5)', blur: 20 * u, offsetY: 6 * u }) });
    if (p === 'parlak') o.set({ shadow: new fabric.Shadow({ color: 'rgba(255,216,74,.9)', blur: 30 * u, offsetX: 0, offsetY: 0 }) });
    if (!o.hp.gold && typeof o.fill !== 'string') o.set('fill', '#ffffff');
    applyRich(o);
  }
  function applyProp(o, p, v) {
    if (p === 'round') {
      o.hp = { ...(o.hp || {}), round: v };
      o.clipPath = v > 0 ? new fabric.Rect({ width: o.width, height: o.height, rx: Math.min(o.width, o.height) / 2 * v, ry: Math.min(o.width, o.height) / 2 * v, originX: 'center', originY: 'center' }) : null;
      o.dirty = true; return;
    }
    if (p === 'text') { o.hp = { ...(o.hp || {}), raw: v }; applyRich(o); return; }
    if (p === 'em') { o.hp = { ...(o.hp || {}), em: v }; applyRich(o); return; }
    if (p === 'fill' && o.hp && o.hp.gold) o.hp.gold = false;
    if (p === 'fontSize') v = v / (o.scaleY || 1);
    if (p === 'rx') o.set('ry', v);
    if (p === 'strokeWidth' && isText(o)) o.set('paintFirst', 'stroke');
    if (p === 'strokeWidth' && v > 0 && !o.stroke) o.set('stroke', '#000000');
    if (p === 'fontWeight') v = +v;
    o.set(p, v);
    if (isText(o) && ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'charSpacing', 'fill'].includes(p)) applyRich(o);
  }
  const props = $('#props');
  props.addEventListener('input', e => exclusive(async () => {
    const o = main.getActiveObject(); if (!o) return;
    if (e.target.dataset.deco && isText(o) && o.hp && o.hp.deco) {
      const k = e.target.dataset.deco; if (k === 'style') return;
      o.hp.deco[k] = k === 'pad' ? +e.target.value : e.target.value; ensureDeco(o); main.requestRenderAll(); snapSoon(); return;
    }
    const p = e.target.dataset.p; if (!p) return;
    let v = e.target.value; if (e.target.type === 'range' || e.target.type === 'number') v = +v;
    if (p === 'fontFamily') { await ensureFonts([v]); if (ARABIC.has(v)) o.set({ charSpacing: 0 }); }
    applyProp(o, p, v);
    if (isText(o)) { o.initDimensions(); ensureDeco(o); }
    o.setCoords(); main.requestRenderAll(); snapSoon();
    if (p === 'fontFamily') renderProps();
  }));
  props.addEventListener('change', e => exclusive(() => {
    const o = main.getActiveObject(); if (!o || e.target.dataset.deco !== 'style' || !isText(o)) return;
    const st = e.target.value;
    o.hp = { ...(o.hp || {}), id: (o.hp && o.hp.id) || newId(), deco: st ? { style: st, color: DECO.STYLES[st].colors[0], pad: 1 } : null };
    ensureDeco(o); main.requestRenderAll(); snap(); renderProps();
  }));
  props.addEventListener('click', e => exclusive(async () => {
    const o = main.getActiveObject(); if (!o) return; const t = e.target.closest('button,input[type=checkbox]'); if (!t) return;
    const d = t.dataset;
    if (d.dc && o.hp && o.hp.deco) { o.hp.deco.color = d.dc; ensureDeco(o); main.requestRenderAll(); snap(); renderProps(); return; }
    if (d.decoAct === 'seed' && o.hp && o.hp.deco) { o.hp.deco.seed = (o.hp.deco.seed || 7) + 13; ensureDeco(o); main.requestRenderAll(); snap(); return; }
    if (d.preset) { textPreset(o, d.preset); ensureDeco(o); main.requestRenderAll(); snap(); renderProps(); return; }
    if (d.sw === 'em') applyProp(o, 'em', d.c);
    else if (d.sw) applyProp(o, d.sw, d.c);
    else if (d.set) o.set(d.set, d.v);
    else if (d.clear) o.set(d.clear, d.clear === 'fill' ? 'transparent' : '');
    else if (d.toggle === 'italic') o.set('fontStyle', o.fontStyle === 'italic' ? 'normal' : 'italic');
    else if (d.toggle === 'upper') { const r = rawOf(o); o.hp = { ...(o.hp || {}), raw: r === upTR(r) ? r.toLocaleLowerCase('tr-TR') : upTR(r) }; applyRich(o); }
    else if (d.toggle === 'rtl') o.set('direction', o.direction === 'rtl' ? 'ltr' : 'rtl');
    else if (d.toggle === 'shadow') o.set('shadow', t.checked ? new fabric.Shadow({ color: 'rgba(0,0,0,.5)', blur: 18 * unit(), offsetX: 0, offsetY: 6 * unit() }) : null);
    else if (d.act) { await act(d.act, o); return; }
    else return;
    if (isText(o)) { o.initDimensions(); if (o.hp && o.hp.gold) o.set('fill', goldFill(o)); ensureDeco(o); }
    o.dirty = true; main.requestRenderAll(); snap(); if (d.toggle !== 'shadow') renderProps();
  }));

  async function act(a, o) {
    switch (a) {
      case 'front': main.bringForward(o); if (isText(o)) ensureDeco(o); break;
      case 'back': { const idx = main.getObjects().indexOf(o), min = main.getObjects().filter(x => isBgPart(x)).length; if (idx > min) main.sendBackwards(o); if (isText(o)) ensureDeco(o); break; }
      case 'cx': o.setPositionByOrigin(new fabric.Point(W / 2, o.getCenterPoint().y), 'center', 'center'); break;
      case 'cy': o.setPositionByOrigin(new fabric.Point(o.getCenterPoint().x, H / 2), 'center', 'center'); break;
      case 'dup': return duplicate(o);
      case 'lock': { const l = !o.lockMovementX; o.set({ lockMovementX: l, lockMovementY: l, lockScalingX: l, lockScalingY: l, lockRotation: l, hasControls: !l }); break; }
      case 'del': return removeActive();
      case 'asBg': { const src = o.getSrc(); main.remove(o); await setBgImage(src, {}); if (!byName('__bgov')) setOverlay('#000000', 'duz', 0.3); break; }
      case 'flipX': o.set('flipX', !o.flipX); break;
    }
    if (isText(o)) moveDeco(o);
    o.setCoords(); main.requestRenderAll(); snap(); renderProps();
  }
  function duplicate(o) {
    o.clone(c => {
      main.discardActiveObject();
      c.set({ left: o.left + 24, top: o.top + 24, evented: true });
      const fix = x => { if (isText(x) && x.hp) { x.hp = { ...x.hp, id: newId() }; ensureDeco(x); } };
      if (c.type === 'activeSelection') { c.canvas = main; c.forEachObject(x => { main.add(x); fix(x); }); c.setCoords(); } else { main.add(c); fix(c); }
      main.setActiveObject(c); main.requestRenderAll(); snap();
    }, EXTRA);
  }
  function removeActive() {
    const objs = main.getActiveObjects(); if (!objs.length) return;
    main.discardActiveObject(); objs.forEach(o => main.remove(o)); main.requestRenderAll(); snap(); renderProps();
  }
  function renderLayers() {
    const ol = $('#layers'); if (!ol || canvas !== main) return;
    const act_ = main.getActiveObjects();
    ol.innerHTML = userObjects().slice().reverse().map(o => {
      const i = main.getObjects().indexOf(o);
      const label = isText(o) ? (o.text || '').replace(/\s+/g, ' ').slice(0, 28) : (o.name || o.type);
      return `<li data-i="${i}" class="${act_.includes(o) ? 'on' : ''}"><span>${esc(label)}</span><em>${o.lockMovementX ? '🔒 ' : ''}${esc(isText(o) ? (o.name || 'Metin') : '')}</em></li>`;
    }).join('') || '<p class="hint">Henüz öğe yok.</p>';
  }
  $('#layers').onclick = e => { const li = e.target.closest('li'); if (!li) return; const o = main.getObjects()[+li.dataset.i]; if (o) { main.setActiveObject(o); main.requestRenderAll(); renderProps(); renderLayers(); } };
  main.on('selection:created', () => openTab('secili'));
  main.on('selection:updated', () => { renderProps(); renderLayers(); });
  main.on('selection:cleared', () => { renderProps(); renderLayers(); });

  // ---------- Seslendirme & video ----------
  $('#vVoice').innerHTML = `<optgroup label="Erkek">${V.VOICES.filter(v => v.g === 'e').map(v => `<option value="${v.id}">${v.label} (${v.id})</option>`).join('')}</optgroup><optgroup label="Kadın">${V.VOICES.filter(v => v.g === 'k').map(v => `<option value="${v.id}">${v.label} (${v.id})</option>`).join('')}</optgroup>`;
  $('#vStyle').innerHTML = V.STYLES.map(s => `<option value="${s.id}">${s.label}</option>`).join('');
  $('#vVoice').value = localStorage.getItem('hp-voice') || 'Charon'; $('#vStyle').value = localStorage.getItem('hp-vstyle') || 'vakur';
  $('#vVoice').onchange = () => localStorage.setItem('hp-voice', $('#vVoice').value); $('#vStyle').onchange = () => localStorage.setItem('hp-vstyle', $('#vStyle').value);
  function designText() {
    return main.getObjects().filter(o => !isBgPart(o) && !isDeco(o)).filter(o => isText(o) && !(o.hp && o.hp.brand) && !ARABIC.has(o.fontFamily) && !/^\d+\.?$/.test((o.text || '').trim()) && o.name !== 'Görsel notu')
      .sort((a, b) => a.getBoundingRect(true).top - b.getBoundingRect(true).top || a.getBoundingRect(true).left - b.getBoundingRect(true).left)
      .map(o => o.text.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean).join('\n');
  }
  $('#vFromDesign').onclick = () => { $('#vText').value = designText(); };
  let voice = null;
  async function setVoice(blob, name) {
    voice = { blob, name, buffer: await V.toBuffer(blob) };
    const a = $('#vAudio'); a.src = URL.createObjectURL(blob); a.style.display = '';
    $('#vStatus').textContent = `Ses hazır (${voice.buffer.duration.toFixed(1)} sn). Şimdi video oluşturabilirsin.`;
  }
  $('#vSpeak').onclick = async () => {
    const text = $('#vText').value.trim(); if (!text) return toast('Önce okunacak metni yaz.');
    if (!V.getKey()) return toast('Seslendirme için Gemini API anahtarını gir.');
    const b = $('#vSpeak'); b.disabled = true; $('#vStatus').textContent = 'Seslendiriliyor…';
    try { const r = await V.speak({ text, voice: $('#vVoice').value, style: $('#vStyle').value, speed: $('#vSpeed').value }); await setVoice(V.pcmToWav(r.b64, r.rate), 'gemini'); }
    catch (e) { $('#vStatus').textContent = e.message; }
    finally { b.disabled = false; }
  };
  let micRec = null;
  $('#vMic').onclick = async () => {
    const b = $('#vMic');
    if (micRec) { micRec.stop(); return; }
    try {
      const ms = await navigator.mediaDevices.getUserMedia({ audio: true }); const parts = [];
      micRec = new MediaRecorder(ms); micRec.ondataavailable = e => e.data.size && parts.push(e.data);
      micRec.onstop = async () => {
        ms.getTracks().forEach(t => t.stop()); micRec = null; b.textContent = '● Mikrofonla kaydet'; b.classList.remove('primary');
        try { await setVoice(new Blob(parts, { type: parts[0] ? parts[0].type : 'audio/webm' }), 'mikrofon'); } catch { $('#vStatus').textContent = 'Kayıt okunamadı.'; }
      };
      micRec.start(); b.textContent = '■ Kaydı bitir'; b.classList.add('primary'); $('#vStatus').textContent = 'Kaydediliyor… Metni oku, bitince “Kaydı bitir”e bas.';
    } catch { toast('Mikrofona izin verilmedi.'); }
  };
  $('#vWav').onclick = () => { if (!voice) return toast('Önce seslendir ya da kaydet.'); const a = document.createElement('a'); a.href = URL.createObjectURL(voice.blob); a.download = `huzurpinari-ses.${voice.blob.type.includes('wav') ? 'wav' : 'webm'}`; a.click(); };
  let lastVideo = null;
  $('#vVideo').onclick = async () => {
    const b = $('#vVideo'); b.disabled = true;
    try {
      const img = await loadHTMLImage(exportURL('jpg', 0.95));
      $('#vStatus').textContent = 'Video kaydediliyor… (sesin süresi kadar sürer, sekmeden çıkma)';
      lastVideo = await V.makeVideo({ image: img, audio: voice && voice.buffer, motion: $('#vMotion').value, onProgress: p => { $('#vStatus').textContent = `Video kaydediliyor… %${Math.round(p * 100)}`; } });
      const v = $('#vPreview'); v.src = URL.createObjectURL(lastVideo); v.style.display = ''; $('#vVideoBtns').style.display = '';
      $('#vStatus').textContent = `Video hazır (${lastVideo.type.includes('mp4') ? 'MP4' : 'WebM'}).`;
    } catch (e) { $('#vStatus').textContent = 'Video oluşturulamadı: ' + e.message; }
    finally { b.disabled = false; }
  };
  const vidName = () => `huzurpinari-${fmtKey}-${Date.now().toString(36)}.${lastVideo && lastVideo.type.includes('mp4') ? 'mp4' : 'webm'}`;
  $('#vVidDl').onclick = () => { if (!lastVideo) return; const a = document.createElement('a'); a.href = URL.createObjectURL(lastVideo); a.download = vidName(); a.click(); };
  $('#vVidShare').onclick = async () => { if (!lastVideo) return; const f = new File([lastVideo], vidName(), { type: lastVideo.type }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); else toast('Bu cihaz video paylaşmayı desteklemiyor; indirip paylaşabilirsin.'); } catch { } };

  // ---------- Klavye ----------
  document.addEventListener('keydown', e => {
    const tag = (document.activeElement || {}).tagName; const typing = /INPUT|TEXTAREA|SELECT/.test(tag);
    const o = main.getActiveObject(); const editing = o && o.isEditing;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing && !editing) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !typing && !editing) { e.preventDefault(); redo(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveDesign(false); return; }
    if (typing || editing || !o) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicate(o); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeActive(); return; }
    const step = e.shiftKey ? 10 : 1;
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (mv) { e.preventDefault(); o.set({ left: o.left + mv[0], top: o.top + mv[1] }); o.setCoords(); if (isText(o)) moveDeco(o); main.requestRenderAll(); snapSoon(); }
  });
  $('#undo').onclick = undo; $('#redo').onclick = redo;

  // ---------- Tema ----------
  const setTheme = t => { document.documentElement.dataset.theme = t; localStorage.setItem('hp-theme', t); };
  setTheme(localStorage.getItem('hp-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('#theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

  // ---------- Dışa aktarma ----------
  function exportURL(type = 'png', q = 0.92, scale = 1) {
    main.discardActiveObject();
    main.setZoom(1); main.setDimensions({ width: W, height: H }, { backstoreOnly: true });
    const url = main.toDataURL({ format: type === 'jpg' ? 'jpeg' : 'png', quality: q, multiplier: scale, enableRetinaScaling: false });
    fit(); return url;
  }
  const fileName = t => `huzurpinari-${fmtKey}-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}.${t}`;
  $('#dlBtn').onclick = () => { $('#dlInfo').textContent = `${W}×${H} piksel olarak indirilecek.`; $('#shareBtn').style.display = navigator.canShare ? '' : 'none'; $('#dlDialog').showModal(); };
  $('#dlGo').onclick = () => {
    const t = $('#dlType').value; const a = document.createElement('a');
    a.href = exportURL(t, +$('#dlQ').value); a.download = fileName(t); document.body.appendChild(a); a.click(); a.remove();
    $('#dlDialog').close(); toast('İndirildi');
  };
  $('#shareBtn').onclick = async () => {
    const t = $('#dlType').value; const blob = await (await fetch(exportURL(t, +$('#dlQ').value))).blob();
    const file = new File([blob], fileName(t), { type: blob.type });
    try { if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'Huzur Pınarı' }); else toast('Bu cihaz dosya paylaşmayı desteklemiyor'); } catch (e) { }
    $('#dlDialog').close();
  };

  // ---------- Kayıtlı tasarımlar ----------
  async function saveDesign(asNew) {
    let name = current.name;
    if (asNew || !current.id) { name = prompt('Tasarım adı:', current.name || `Tasarım ${new Date().toLocaleDateString('tr-TR')}`); if (!name) return; }
    const id = (asNew || !current.id) ? Date.now().toString(36) : current.id;
    const thumb = exportURL('jpg', 0.7, Math.min(1, 320 / Math.max(W, H)));
    const list = (await S.get('designs')) || [];
    const meta = { id, name, fmt: fmtKey, thumb, ts: Date.now() };
    const i = list.findIndex(d => d.id === id); if (i >= 0) list[i] = meta; else list.unshift(meta);
    await S.set('d:' + id, json()); await S.set('designs', list);
    current = { id, name }; autosave(); toast('“' + name + '” kaydedildi'); renderDesigns();
  }
  async function renderDesigns() {
    const list = (await S.get('designs')) || [];
    $('#designs').innerHTML = list.map(d => `<div class="design" data-id="${d.id}"><img src="${d.thumb}" alt="" data-open="1"><div><span title="${esc(d.name)}">${esc(d.name)}</span><button data-del="1" class="ghost">Sil</button></div></div>`).join('') || '<p class="hint">Henüz kayıtlı tasarım yok. Üstteki “Kaydet” ile ekleyebilirsin.</p>';
  }
  $('#designs').onclick = async e => {
    const card = e.target.closest('.design'); if (!card) return; const id = card.dataset.id;
    const list = (await S.get('designs')) || []; const d = list.find(x => x.id === id); if (!d) return;
    if (e.target.dataset.del) { if (!confirm('“' + d.name + '” silinsin mi?')) return; await S.del('d:' + id); await S.set('designs', list.filter(x => x.id !== id)); if (current.id === id) current = { id: null, name: '' }; renderDesigns(); return; }
    if (e.target.dataset.open) { const j = await S.get('d:' + id); await setFormat(d.fmt, false); await loadJSON(j); current = { id, name: d.name }; resetHistory(); toast('“' + d.name + '” açıldı'); }
  };
  $('#saveBtn').onclick = () => saveDesign(false);
  $('#saveAsBtn').onclick = () => saveDesign(true);
  $('#newBtn').onclick = async () => { if (userObjects().length && !confirm('Yeni boş tasarım açılsın mı?')) return; await applyTemplate('bos'); };

  // ---------- Başlangıç ----------
  fillBrandForm(); renderRecent(); renderAi(); renderTplGrid(); openTab('sablon');
  const saved = await S.get('current').catch(() => null);
  if (saved && saved.json) {
    await setFormat(saved.fmt in FORMATS ? saved.fmt : 'ig_square', false);
    await loadJSON(saved.json); current = { id: saved.id || null, name: saved.name || '' }; resetHistory();
  } else {
    await setFormat('ig_square', false); await applyTemplate('doga_soz'); resetHistory();
  }
  fit(); renderGuides();
  document.fonts.ready.then(() => { main.getObjects().forEach(o => { if (isText(o)) { o.initDimensions(); if (o.hp && o.hp.gold) o.set('fill', goldFill(o)); } }); refreshAllDecos(); main.requestRenderAll(); });
  setTimeout(renderPreviews, 600);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });

  window.HP = { canvas: main, setFormat, applyTemplate, exportURL, buildBrand, renderPreviews, setScene, get W() { return W; }, get H() { return H; } };
})();

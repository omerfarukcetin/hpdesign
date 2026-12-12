/* HP Design — Huzur Pınarı tasarım stüdyosu (1. aşama) */
(async () => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = window.HPStore;

  // ---------- Sabitler ----------
  const FORMATS = {
    ig_square:   { name: 'Instagram kare · 1080×1080', w: 1080, h: 1080 },
    ig_portrait: { name: 'Instagram dikey · 1080×1350', w: 1080, h: 1350 },
    story:       { name: 'Story / Reels / Shorts · 1080×1920', w: 1080, h: 1920, safe: { x: 90, y: 250, w: 900, h: 1370 }, brandBox: { x: 0, y: 200, w: 1080, h: 1480 } },
    yt_thumb:    { name: 'YouTube küçük resim · 1280×720', w: 1280, h: 720, safe: { x: 64, y: 56, w: 1152, h: 560 } },
    yt_banner:   { name: 'YouTube kanal kapağı · 2560×1440', w: 2560, h: 1440, safe: { x: 507, y: 508, w: 1546, h: 423 }, brandInSafe: true },
    fb_post:     { name: 'Facebook / X / bağlantı · 1200×630', w: 1200, h: 630, safe: { x: 70, y: 60, w: 1060, h: 510 } },
  };
  const FONTS = ['Plus Jakarta Sans', 'Montserrat', 'Poppins', 'Oswald', 'Bebas Neue', 'Lora', 'Playfair Display', 'Cormorant Garamond', 'Amiri', 'Scheherazade New', 'Noto Naskh Arabic', 'Reem Kufi'];
  const ARABIC = new Set(['Amiri', 'Scheherazade New', 'Noto Naskh Arabic', 'Reem Kufi']);
  const GRADS = [['#0f3d36', '#0b2621', 180], ['#0f7f7c', '#073b3a', 160], ['#1c2a4a', '#0d1426', 160], ['#f4ecda', '#e6d7b5', 180], ['#c48a12', '#6b4205', 150],
    ['#3a2f24', '#16110c', 180], ['#5fd0b4', '#1d8f8c', 135], ['#e9eef6', '#a9b8d3', 180], ['#4a1f66', '#120620', 'radial'], ['#1a1a1a', '#000000', 'radial']];
  const EXTRA = ['name', 'hp', 'selectable', 'evented', 'hasControls', 'lockMovementX', 'lockMovementY', 'lockScalingX', 'lockScalingY', 'lockRotation', 'direction', 'paintFirst'];
  const DEFAULT_BRAND = {
    name: 'Huzur Pınarı', site: 'huzurpinari.com', handle: '@huzurpinari', logo: null,
    showName: true, showSite: true, showHandle: false, pos: 'bc', scale: 1, auto: true,
    colors: ['#0f7f7c', '#c48a12', '#0f3d36', '#f4ecda', '#ffffff'], font: 'Plus Jakarta Sans', colorMode: 'auto'
  };

  // ---------- Durum ----------
  let fmtKey = 'ig_square', W = 1080, H = 1080, zoom = 1;
  let brand = { ...DEFAULT_BRAND, ...(await S.get('brand').catch(() => null) || {}) };
  let current = { id: null, name: '' };
  let recent = (await S.get('recentImgs').catch(() => null)) || [];

  fabric.textureSize = 4096;
  fabric.Object.prototype.set({ transparentCorners: false, cornerColor: '#0f7f7c', cornerStrokeColor: '#fff', borderColor: '#0f7f7c', cornerStyle: 'circle', cornerSize: 14, padding: 4, borderScaleFactor: 1.5 });
  if (matchMedia('(pointer:coarse)').matches) fabric.Object.prototype.set({ cornerSize: 22, touchCornerSize: 34 });

  const canvas = new fabric.Canvas('c', { preserveObjectStacking: true, backgroundColor: '#ffffff', enableRetinaScaling: true, stopContextMenu: true });
  canvas.wrapperEl.appendChild($('#guides'));
  const snapV = document.createElement('div'), snapH = document.createElement('div');
  [snapV, snapH].forEach(d => { d.style.cssText = 'position:absolute;background:#e9b44a;pointer-events:none;display:none;z-index:5'; canvas.wrapperEl.appendChild(d); });
  snapV.style.cssText += ';top:0;bottom:0;width:1px;left:50%'; snapH.style.cssText += ';left:0;right:0;height:1px;top:50%';

  const F = () => FORMATS[fmtKey];
  const box = () => F().safe || { x: Math.round(Math.min(W, H) * 0.1), y: Math.round(Math.min(W, H) * 0.1), w: W - 2 * Math.round(Math.min(W, H) * 0.1), h: H - 2 * Math.round(Math.min(W, H) * 0.1) };
  const unit = () => { const b = box(); return Math.min(b.w / 864, b.w > b.h * 1.2 ? b.h / 500 : b.h / 864); };
  const isText = o => o && (o.type === 'textbox' || o.type === 'i-text' || o.type === 'text');
  const isBgPart = o => o && (o.name === '__bg' || o.name === '__bgimg' || o.name === '__bgov');
  const byName = n => canvas.getObjects().find(o => o.name === n);
  const userObjects = () => canvas.getObjects().filter(o => !isBgPart(o));

  // ---------- Yardımcılar ----------
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  async function ensureFonts(list) {
    const uniq = [...new Set(list.filter(Boolean))];
    await Promise.all(uniq.flatMap(f => ['400', '700', '800', 'italic 400'].map(w => document.fonts.load(`${w} 40px "${f}"`).catch(() => { }))));
    uniq.forEach(f => fabric.util.clearFabricFontCache(f));
  }
  function hexOf(c, fallback = '#ffffff') {
    if (typeof c !== 'string') return fallback;
    if (/^#[0-9a-f]{6}$/i.test(c)) return c;
    if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + [...c.slice(1)].map(x => x + x).join('');
    const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); if (m) return '#' + m.slice(1, 4).map(n => (+n).toString(16).padStart(2, '0')).join('');
    return fallback;
  }
  function lum(hex) { const h = hexOf(hex, '#000000'); const [r, g, b] = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
  function bgIsLight() {
    const img = byName('__bgimg'); const ov = byName('__bgov');
    if (img) return false;
    const bg = byName('__bg'); if (!bg || !bg.hp) return true;
    const l = bg.hp.type === 'grad' ? (lum(bg.hp.c1) + lum(bg.hp.c2)) / 2 : lum(bg.hp.c);
    return l > 0.55 && !(ov && ov.opacity > 0.3);
  }
  const inkColor = () => bgIsLight() ? '#2b2620' : '#ffffff';
  function readFile(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); }); }
  function loadHTMLImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  async function downscale(file, max = 2560, keepPng = false) {
    const src = await readFile(file); const img = await loadHTMLImage(src);
    const s = Math.min(1, max / Math.max(img.width, img.height));
    const png = keepPng || /png|webp|gif|svg/.test(file.type);
    if (s === 1 && file.size < 1.5e6) return src;
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    return png ? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg', 0.9);
  }
  const fabricImg = src => new Promise(res => fabric.Image.fromURL(src, img => res(img), { crossOrigin: 'anonymous' }));

  // ---------- Arka plan ----------
  function gradientFor(c1, c2, angle) {
    if (angle === 'radial') {
      return new fabric.Gradient({ type: 'radial', coords: { x1: W / 2, y1: H * 0.38, r1: 0, x2: W / 2, y2: H * 0.38, r2: Math.max(W, H) * 0.8 }, colorStops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }] });
    }
    const a = (+angle) * Math.PI / 180, len = Math.abs(W * Math.sin(a)) + Math.abs(H * Math.cos(a));
    const cx = W / 2, cy = H / 2;
    return new fabric.Gradient({ type: 'linear', coords: { x1: cx - Math.sin(a) * len / 2, y1: cy + Math.cos(a) * len / 2, x2: cx + Math.sin(a) * len / 2, y2: cy - Math.cos(a) * len / 2 }, colorStops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }] });
  }
  function ensureBg() {
    let bg = byName('__bg');
    if (!bg) { bg = new fabric.Rect({ left: 0, top: 0, width: W, height: H, fill: '#ffffff', name: '__bg', selectable: false, evented: false, hp: { type: 'color', c: '#ffffff' } }); canvas.add(bg); }
    bg.set({ left: 0, top: 0, width: W, height: H, scaleX: 1, scaleY: 1 });
    if (bg.hp && bg.hp.type === 'grad') bg.set('fill', gradientFor(bg.hp.c1, bg.hp.c2, bg.hp.angle));
    orderBg(); return bg;
  }
  function orderBg() {
    let i = 0;['__bg', '__bgimg', '__bgov'].forEach(n => { const o = byName(n); if (o) canvas.moveTo(o, i++); });
  }
  function setBgColor(c) { const bg = ensureBg(); bg.set({ fill: c, hp: { type: 'color', c } }); canvas.requestRenderAll(); }
  function setBgGradient(c1, c2, angle) { const bg = ensureBg(); bg.set({ fill: gradientFor(c1, c2, angle), hp: { type: 'grad', c1, c2, angle } }); canvas.requestRenderAll(); }
  function coverImage(img) {
    const s = Math.max(W / img.width, H / img.height);
    img.set({ scaleX: s, scaleY: s, originX: 'center', originY: 'center', left: W / 2, top: H / 2 });
  }
  async function setBgImage(src) {
    const old = byName('__bgimg'); if (old) canvas.remove(old);
    const img = await fabricImg(src);
    img.set({ name: '__bgimg', selectable: false, evented: false }); coverImage(img);
    canvas.add(img); applyBgFilters(); orderBg(); canvas.requestRenderAll();
  }
  function applyBgFilters() {
    const img = byName('__bgimg');
    const dim = +$('#bgDim').value, blur = +$('#bgBlur').value;
    if (img) { img.filters = blur > 0 ? [new fabric.Image.filters.Blur({ blur })] : []; img.applyFilters(); }
    let ov = byName('__bgov');
    if (dim > 0) {
      if (!ov) { ov = new fabric.Rect({ name: '__bgov', left: 0, top: 0, selectable: false, evented: false, fill: '#000000' }); canvas.add(ov); }
      ov.set({ width: W, height: H, opacity: dim });
    } else if (ov) canvas.remove(ov);
    orderBg(); canvas.requestRenderAll();
  }

  // ---------- Şablon bağlamı ----------
  function makeCtx() {
    const b = box(), u = unit();
    return {
      W, H, box: b, u, fmt: F(), brand,
      fonts: ensureFonts,
      bg: setBgGradient, bgColor: setBgColor,
      add: (...objs) => objs.forEach(o => canvas.add(o)),
      text(str, o = {}) {
        const wr = o.widthRatio || 0.94; delete o.widthRatio;
        return new fabric.Textbox(str, { fontFamily: brand.font || 'Plus Jakarta Sans', fontSize: 40 * u, fill: '#ffffff', textAlign: 'center', originX: 'center', width: b.w * wr, name: 'Metin', ...o });
      },
      rect: o => new fabric.Rect({ name: 'Şekil', ...o }),
      line: (len, o = {}) => new fabric.Line([0, 0, len, 0], { name: 'Çizgi', strokeLineCap: 'round', ...o }),
      star: (r, o = {}) => new fabric.Polygon(starPoints(r), { originX: 'center', originY: 'center', name: 'Yıldız', ...o }),
      stack(objs, gap, align = 'center', area = b) {
        let f = 1;
        for (let pass = 0; pass < 2; pass++) {
          const hs = objs.map(o => o.getScaledHeight());
          const total = hs.reduce((a, c) => a + c, 0) + gap * f * (objs.length - 1);
          if (pass === 0 && total > area.h) { f = area.h / total * 0.98; objs.forEach(o => o.set({ scaleX: (o.scaleX || 1) * f, scaleY: (o.scaleY || 1) * f })); continue; }
          let y = area.y + (area.h - total) / 2;
          objs.forEach((o, i) => {
            o.set({ originY: 'top', originX: align === 'left' ? 'left' : 'center', left: align === 'left' ? area.x : area.x + area.w / 2, top: y });
            o.setCoords(); y += hs[i] + gap * f;
          });
          break;
        }
      }
    };
  }
  function starPoints(R) {
    const r = R * 0.765, pts = [];
    for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, rr = i % 2 ? r : R; pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr }); }
    return pts;
  }

  // ---------- Marka ----------
  async function buildBrand() {
    userObjects().filter(o => o.hp && o.hp.brand).forEach(o => canvas.remove(o));
    const sub = [brand.showSite && brand.site, brand.showHandle && brand.handle].filter(Boolean).join('   ·   ');
    if (!brand.logo && !(brand.showName && brand.name) && !sub) return;
    const fmt = F(), u = unit() * (brand.scale || 1);
    const bb = fmt.brandInSafe ? fmt.safe : (fmt.brandBox || { x: 0, y: 0, w: W, h: H });
    const dark = brand.colorMode === 'dark' || (brand.colorMode === 'auto' && bgIsLight());
    const color = dark ? '#2b2620' : '#ffffff';
    const shadow = byName('__bgimg') ? new fabric.Shadow({ color: 'rgba(0,0,0,.6)', blur: 10 * u }) : null;
    await ensureFonts([brand.font]);
    const parts = []; const lh = 70 * u; let x = 0;
    if (brand.logo) {
      const img = await fabricImg(brand.logo);
      img.scaleToHeight(lh); img.set({ left: 0, top: 0 }); parts.push(img); x = img.getScaledWidth() + 16 * u;
    }
    const texts = [];
    if (brand.showName && brand.name) texts.push(new fabric.Text(brand.name, { fontFamily: brand.font, fontWeight: 800, fontSize: 30 * u, fill: color, shadow }));
    if (sub) texts.push(new fabric.Text(sub, { fontFamily: brand.font, fontWeight: 600, fontSize: 22 * u, fill: color, opacity: 0.85, shadow }));
    const th = texts.reduce((a, t) => a + t.height, 0) + (texts.length > 1 ? 4 * u : 0);
    let ty = (brand.logo ? lh : th) / 2 - th / 2;
    const center = !brand.logo && brand.pos[1] === 'c';
    const tw = Math.max(0, ...texts.map(t => t.width));
    texts.forEach(t => { t.set({ left: center ? x + (tw - t.width) / 2 : x, top: ty }); ty += t.height + 4 * u; parts.push(t); });
    const g = new fabric.Group(parts, { name: 'Marka', hp: { brand: true } });
    const m = 44 * unit();
    const [v, h] = brand.pos;
    g.set({
      originX: h === 'l' ? 'left' : h === 'r' ? 'right' : 'center',
      originY: v === 't' ? 'top' : 'bottom',
      left: h === 'l' ? bb.x + m : h === 'r' ? bb.x + bb.w - m : bb.x + bb.w / 2,
      top: v === 't' ? bb.y + m * (fmt.brandInSafe ? 0.4 : 1) : bb.y + bb.h - m * (fmt.brandInSafe ? 0.4 : 1),
    });
    canvas.add(g); g.setCoords(); canvas.requestRenderAll();
  }

  // ---------- Geçmiş & otomatik kayıt ----------
  let hist = [], hi = -1, lock = false;
  const json = () => JSON.stringify(canvas.toJSON(EXTRA));
  const state = () => JSON.stringify({ f: fmtKey, j: canvas.toJSON(EXTRA) });
  async function restoreState(st) { const o = JSON.parse(st); if (o.f !== fmtKey) await setFormat(o.f, false); await loadJSON(o.j); }
  function snap() {
    if (lock) return;
    const j = state(); if (hist[hi] === j) return;
    hist = hist.slice(0, hi + 1); hist.push(j); if (hist.length > 60) hist.shift(); hi = hist.length - 1;
    updUndo(); autosave(); renderLayers();
  }
  const snapSoon = debounce(snap, 400);
  function updUndo() { $('#undo').disabled = hi <= 0; $('#redo').disabled = hi >= hist.length - 1; }
  async function loadJSON(j) {
    lock = true;
    await new Promise(res => canvas.loadFromJSON(j, res));
    const fonts = canvas.getObjects().flatMap(o => o.type === 'group' ? o.getObjects() : [o]).filter(isText).map(o => o.fontFamily);
    await ensureFonts(fonts);
    canvas.getObjects().forEach(o => { (o.type === 'group' ? o.getObjects() : [o]).forEach(t => isText(t) && t.initDimensions()); o.setCoords(); });
    canvas.renderAll(); lock = false; renderProps(); renderLayers();
  }
  async function undo() { if (hi > 0) { hi--; await restoreState(hist[hi]); updUndo(); autosave(); } }
  async function redo() { if (hi < hist.length - 1) { hi++; await restoreState(hist[hi]); updUndo(); autosave(); } }
  const autosave = debounce(async () => {
    try { await S.set('current', { fmt: fmtKey, json: json(), id: current.id, name: current.name }); $('#saveState').textContent = 'Taslak kaydedildi'; }
    catch (e) { $('#saveState').textContent = 'Taslak kaydedilemedi'; }
  }, 800);
  function resetHistory() { hist = []; hi = -1; snap(); }

  canvas.on('object:modified', snap);
  canvas.on('object:added', () => !lock && snapSoon());
  canvas.on('object:removed', () => !lock && snapSoon());
  canvas.on('text:changed', e => { snapSoon(); syncTextArea(e.target); });

  // ---------- Ekrana sığdırma & kılavuz ----------
  function fit() {
    const r = $('#wrap').getBoundingClientRect(); const pad = r.width < 500 ? 16 : 40;
    zoom = Math.max(0.03, Math.min((r.width - pad) / W, (r.height - pad) / H));
    canvas.setDimensions({ width: Math.round(W * zoom), height: Math.round(H * zoom) });
    canvas.setZoom(zoom); canvas.calcOffset(); canvas.requestRenderAll();
    $('#sizeInfo').textContent = `${W}×${H} px · %${Math.round(zoom * 100)}`;
  }
  new ResizeObserver(debounce(fit, 60)).observe($('#wrap'));
  function renderGuides() {
    const g = $('#guides'); g.style.cssText = 'inset:0'; g.innerHTML = '';
    if (!$('#guideToggle').checked) return;
    const pct = (b, cls, label) => `<div class="g ${cls || ''}" style="left:${b.x / W * 100}%;top:${b.y / H * 100}%;width:${b.w / W * 100}%;height:${b.h / H * 100}%"><b>${label}</b></div>`;
    const f = F();
    if (fmtKey === 'yt_banner') {
      g.innerHTML = pct({ x: 0, y: 508, w: W, h: 423 }, 'band', 'Masaüstünde görünen şerit') + pct(f.safe, '', 'Her cihazda görünen alan · 1546×423');
    } else if (fmtKey === 'yt_thumb') {
      g.innerHTML = pct(f.safe, '', 'Güvenli alan') + pct({ x: W - 150, y: H - 70, w: 130, h: 52 }, 'band', 'Süre');
    } else if (f.safe) {
      g.innerHTML = pct(f.safe, '', fmtKey === 'story' ? 'Arayüzden uzak güvenli alan' : 'Güvenli alan');
    }
  }
  $('#guideToggle').onchange = renderGuides;

  // Ortaya yapışma
  canvas.on('object:moving', e => {
    const o = e.target, th = 12 / zoom; let c = o.getCenterPoint(); let v = false, h = false;
    if (Math.abs(c.x - W / 2) < th) { o.setPositionByOrigin(new fabric.Point(W / 2, c.y), 'center', 'center'); v = true; c = o.getCenterPoint(); }
    if (Math.abs(c.y - H / 2) < th) { o.setPositionByOrigin(new fabric.Point(c.x, H / 2), 'center', 'center'); h = true; }
    snapV.style.display = v ? 'block' : 'none'; snapH.style.display = h ? 'block' : 'none';
  });
  canvas.on('mouse:up', () => { snapV.style.display = snapH.style.display = 'none'; });

  // ---------- Format ----------
  const fmtSel = $('#fmt');
  fmtSel.innerHTML = Object.entries(FORMATS).map(([k, f]) => `<option value="${k}">${f.name}</option>`).join('');
  async function setFormat(k, rescale = true) {
    const oW = W, oH = H; fmtKey = k; W = F().w; H = F().h; fmtSel.value = k;
    if (rescale) {
      const sx = W / oW, sy = H / oH, s = Math.min(sx, sy);
      lock = true;
      canvas.getObjects().forEach(o => {
        if (o.name === '__bg') return;
        if (o.name === '__bgov') { o.set({ width: W, height: H }); return; }
        if (o.name === '__bgimg') { coverImage(o); return; }
        const c = o.getCenterPoint();
        o.set({ scaleX: o.scaleX * s, scaleY: o.scaleY * s });
        o.setPositionByOrigin(new fabric.Point(c.x * sx, c.y * sy), 'center', 'center'); o.setCoords();
      });
      ensureBg();
      const hadBrand = userObjects().some(o => o.hp && o.hp.brand);
      if (hadBrand) await buildBrand();
      lock = false; snap();
    }
    fit(); renderGuides();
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
    tasarimlar: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  };
  const LABELS = { sablon: 'Şablon', metin: 'Metin', ogeler: 'Öğeler', gorsel: 'Görsel', arkaplan: 'Arka plan', marka: 'Marka', secili: 'Düzenle', tasarimlar: 'Kayıtlı' };
  $('#rail').innerHTML = Object.keys(ICONS).map(k => `<button data-tab="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>${LABELS[k]}</button>`).join('');
  function openTab(k) {
    $$('#rail button').forEach(b => b.classList.toggle('on', b.dataset.tab === k));
    $$('#panel section').forEach(s => s.classList.toggle('on', s.dataset.tab === k));
    if (k === 'tasarimlar') renderDesigns();
    if (k === 'secili') { renderProps(); renderLayers(); }
  }
  $('#rail').onclick = e => { const b = e.target.closest('button'); if (b) openTab(b.dataset.tab); };

  // ---------- Şablonlar ----------
  $('#tplGrid').innerHTML = HPTemplates.map(t => `<div class="tpl" data-id="${t.id}" style="background:${t.preview};${t.dark ? 'color:#2b2620' : ''}">${t.ar ? `<span class="ar">${t.ar}</span>` : ''}${t.name}<small>${t.sub}</small></div>`).join('');
  $('#tplGrid').onclick = async e => {
    const el = e.target.closest('.tpl'); if (!el) return;
    if (userObjects().length && !confirm('Mevcut tasarım bu şablonla değiştirilsin mi?')) return;
    await applyTemplate(el.dataset.id);
  };
  async function applyTemplate(id) {
    const t = HPTemplates.find(x => x.id === id); if (!t) return;
    lock = true;
    canvas.clear(); canvas.backgroundColor = '#ffffff'; ensureBg();
    $('#bgDim').value = 0; $('#bgBlur').value = 0;
    await t.build(makeCtx());
    orderBg();
    if (brand.auto && id !== 'bos' && id !== 'kanal') await buildBrand();
    canvas.discardActiveObject(); canvas.renderAll(); lock = false;
    current = { id: null, name: '' };
    snap();
  }

  // ---------- Metin ----------
  $$('.add-text').forEach(b => b.onclick = async () => {
    const u = unit(), bx = box(), ink = inkColor();
    const K = {
      h1: ['Başlık', { fontSize: 80 * u, fontWeight: 800 }],
      h2: ['Alt başlık', { fontSize: 50 * u, fontWeight: 700 }],
      p: ['Buraya metninizi yazın. Uzun metinler kutu genişliğinde kendiliğinden alt satıra geçer.', { fontSize: 34 * u, fontWeight: 500, lineHeight: 1.4, width: bx.w * 0.8 }],
      ar: ['بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ', { fontFamily: 'Amiri', fontSize: 64 * u, direction: 'rtl', lineHeight: 1.5 }],
      src: ['Kaynak', { fontSize: 26 * u, fontWeight: 600, fontStyle: 'italic', fill: brand.colors[1] }],
    }[b.dataset.kind];
    const font = K[1].fontFamily || brand.font;
    await ensureFonts([font]);
    const t = new fabric.Textbox(K[0], { fontFamily: font, fill: ink, textAlign: 'center', originX: 'center', originY: 'center', left: W / 2, top: H / 2, width: bx.w * 0.9, name: { h1: 'Başlık', h2: 'Alt başlık', p: 'Metin', ar: 'Arapça', src: 'Kaynak' }[b.dataset.kind], ...K[1] });
    canvas.add(t); canvas.setActiveObject(t); canvas.requestRenderAll(); openTab('secili');
  });

  // ---------- Şekiller ----------
  const SHAPES = [
    ['rect', 'Dikdörtgen', '<rect x="4" y="8" width="26" height="18"/>'],
    ['round', 'Yuvarlak köşe', '<rect x="4" y="8" width="26" height="18" rx="6"/>'],
    ['circle', 'Daire', '<circle cx="17" cy="17" r="12"/>'],
    ['frame', 'Çerçeve', '<rect x="5" y="5" width="24" height="24" rx="4" fill="none" stroke-width="3"/>'],
    ['line', 'Çizgi', '<line x1="4" y1="17" x2="30" y2="17" stroke-width="3"/>'],
    ['star', 'Sekiz köşe yıldız', '<polygon points="' + starPoints(13).map(p => `${(p.x + 17).toFixed(1)},${(p.y + 17).toFixed(1)}`).join(' ') + '"/>'],
    ['arch', 'Kemer (mihrap)', '<path d="M7 31V15C7 9 12 5 17 3c5 2 10 6 10 12v16z"/>'],
    ['pill', 'Etiket', '<rect x="3" y="11" width="28" height="12" rx="6"/>'],
    ['orn', 'Süslü ayraç', '<line x1="2" y1="17" x2="12" y2="17" stroke-width="2"/><line x1="22" y1="17" x2="32" y2="17" stroke-width="2"/><polygon points="17,11 20,17 17,23 14,17"/>'],
  ];
  $('#shapeGrid').innerHTML = SHAPES.map(([k, n, svg]) => `<button data-shape="${k}"><svg viewBox="0 0 34 34">${svg}</svg>${n}</button>`).join('');
  $('#shapeGrid').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const u = unit(), s = 300 * u, fill = brand.colors[0], acc = brand.colors[1];
    const base = { left: W / 2, top: H / 2, originX: 'center', originY: 'center' };
    let o;
    switch (b.dataset.shape) {
      case 'rect': o = new fabric.Rect({ ...base, width: s * 1.3, height: s, fill, name: 'Dikdörtgen' }); break;
      case 'round': o = new fabric.Rect({ ...base, width: s * 1.3, height: s, rx: 28 * u, ry: 28 * u, fill, name: 'Yuvarlak köşe' }); break;
      case 'circle': o = new fabric.Circle({ ...base, radius: s / 2, fill, name: 'Daire' }); break;
      case 'frame': o = new fabric.Rect({ ...base, width: box().w + 60 * u, height: box().h + 60 * u, rx: 24 * u, ry: 24 * u, fill: 'transparent', stroke: acc, strokeWidth: 4 * u, name: 'Çerçeve' }); break;
      case 'line': o = new fabric.Line([0, 0, s, 0], { ...base, stroke: acc, strokeWidth: 4 * u, strokeLineCap: 'round', name: 'Çizgi' }); break;
      case 'star': o = new fabric.Polygon(starPoints(s / 2), { ...base, fill: acc, name: 'Yıldız' }); break;
      case 'arch': o = new fabric.Path('M0 400 L0 170 C0 80 90 22 150 0 C210 22 300 80 300 170 L300 400 Z', { ...base, fill, name: 'Kemer' }); o.scaleToHeight(s * 1.6); break;
      case 'pill': o = new fabric.Rect({ ...base, width: s, height: 70 * u, rx: 35 * u, ry: 35 * u, fill: acc, name: 'Etiket zemini' }); break;
      case 'orn': {
        const L = 120 * u, gap = 26 * u;
        o = new fabric.Group([
          new fabric.Line([-L - gap, 0, -gap, 0], { stroke: acc, strokeWidth: 3 * u, strokeLineCap: 'round' }),
          new fabric.Polygon(starPoints(16 * u), { left: 0, top: 0, originX: 'center', originY: 'center', fill: acc }),
          new fabric.Line([gap, 0, L + gap, 0], { stroke: acc, strokeWidth: 3 * u, strokeLineCap: 'round' }),
        ], { ...base, name: 'Süslü ayraç' });
        break;
      }
    }
    canvas.add(o); canvas.setActiveObject(o); canvas.requestRenderAll(); openTab('secili');
  };

  // ---------- Görseller ----------
  function renderRecent() { $('#recentImgs').innerHTML = recent.map((src, i) => `<img src="${src}" data-i="${i}" alt="">`).join(''); }
  async function addImage(src) {
    const img = await fabricImg(src); const b = box();
    img.scaleToWidth(Math.min(b.w * 0.6, img.width)); if (img.getScaledHeight() > b.h * 0.8) img.scaleToHeight(b.h * 0.8);
    img.set({ left: W / 2, top: H / 2, originX: 'center', originY: 'center', name: 'Görsel' });
    canvas.add(img); canvas.setActiveObject(img); canvas.requestRenderAll(); openTab('secili');
  }
  $('#imgFile').onchange = async e => {
    for (const f of e.target.files) {
      const src = await downscale(f); recent = [src, ...recent.filter(x => x !== src)].slice(0, 9);
      await addImage(src);
    }
    S.set('recentImgs', recent).catch(() => { }); renderRecent(); e.target.value = '';
  };
  $('#recentImgs').onclick = e => { const i = e.target.dataset.i; if (i != null) addImage(recent[i]); };

  // ---------- Arka plan paneli ----------
  $('#gradGrid').innerHTML = GRADS.map(([a, b, ang], i) => `<button data-i="${i}" style="background:${ang === 'radial' ? `radial-gradient(circle,${a},${b})` : `linear-gradient(${ang}deg,${a},${b})`}"></button>`).join('');
  $('#gradGrid').onclick = e => { const i = e.target.dataset.i; if (i == null) return; const [a, b, ang] = GRADS[i]; setBgGradient(a, b, ang); $('#g1').value = a; $('#g2').value = b; snap(); };
  $('#gApply').onclick = () => { const a = $('#gAngle').value; setBgGradient($('#g1').value, $('#g2').value, a === 'radial' ? 'radial' : +a); snap(); };
  $('#bgColor').oninput = e => setBgColor(e.target.value);
  $('#bgColor').onchange = snap;
  $('#bgFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; await setBgImage(await downscale(f, 2560)); if (+$('#bgDim').value === 0) { $('#bgDim').value = 0.35; applyBgFilters(); } snap(); e.target.value = ''; };
  $('#bgDim').oninput = applyBgFilters; $('#bgBlur').oninput = applyBgFilters;
  $('#bgDim').onchange = snap; $('#bgBlur').onchange = snap;
  $('#bgImgRemove').onclick = () => { const o = byName('__bgimg'); if (o) canvas.remove(o); $('#bgDim').value = 0; applyBgFilters(); snap(); };

  // ---------- Marka paneli ----------
  $('#bFont').innerHTML = FONTS.map(f => `<option>${f}</option>`).join('');
  $('#bColors').innerHTML = brand.colors.map((c, i) => `<input type="color" data-i="${i}" value="${c}">`).join('');
  if (!$('#bColorMode')) {
    const l = document.createElement('label'); l.className = 'row';
    l.innerHTML = 'Yazı rengi <select id="bColorMode"><option value="auto">Otomatik</option><option value="light">Açık (beyaz)</option><option value="dark">Koyu</option></select>';
    $('#bPos').closest('label').after(l);
  }
  function fillBrandForm() {
    $('#bName').value = brand.name; $('#bSite').value = brand.site; $('#bHandle').value = brand.handle;
    $('#bShowName').checked = brand.showName; $('#bShowSite').checked = brand.showSite; $('#bShowHandle').checked = brand.showHandle;
    $('#bPos').value = brand.pos; $('#bScale').value = brand.scale; $('#bFont').value = brand.font; $('#bAuto').checked = brand.auto; $('#bColorMode').value = brand.colorMode;
    $('#logoPrev').innerHTML = brand.logo ? `<img src="${brand.logo}" alt="">` : 'Logo yok';
  }
  const saveBrand = debounce(() => S.set('brand', brand).catch(() => toast('Marka kaydedilemedi')), 300);
  const brandLive = debounce(async () => { if (userObjects().some(o => o.hp && o.hp.brand)) { await buildBrand(); snap(); } }, 350);
  const bind = (id, key, prop = 'value', live = true) => $(id).addEventListener(prop === 'checked' ? 'change' : 'input', e => {
    let v = e.target[prop]; if (key === 'scale') v = +v; brand[key] = v; saveBrand(); if (live) brandLive();
  });
  bind('#bName', 'name'); bind('#bSite', 'site'); bind('#bHandle', 'handle');
  bind('#bShowName', 'showName', 'checked'); bind('#bShowSite', 'showSite', 'checked'); bind('#bShowHandle', 'showHandle', 'checked');
  bind('#bPos', 'pos'); bind('#bScale', 'scale'); bind('#bFont', 'font'); bind('#bAuto', 'auto', 'checked', false); bind('#bColorMode', 'colorMode');
  $('#bColors').oninput = e => { const i = e.target.dataset.i; if (i == null) return; brand.colors[i] = e.target.value; saveBrand(); };
  $('#logoFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; brand.logo = await downscale(f, 600, true); saveBrand(); fillBrandForm(); brandLive(); e.target.value = ''; };
  $('#logoDel').onclick = () => { brand.logo = null; saveBrand(); fillBrandForm(); brandLive(); };
  $('#brandAdd').onclick = async () => { await buildBrand(); snap(); toast('Marka eklendi'); };

  // ---------- Seçili öğe paneli ----------
  const swatchRow = p => `<div class="swatches">${[...brand.colors, '#000000'].map(c => `<button data-sw="${p}" data-c="${c}" style="background:${c}" title="${c}"></button>`).join('')}</div>`;
  const row = (label, inner) => `<label class="row"><span>${label}</span>${inner}</label>`;
  const rng = (p, min, max, step, val) => `<input type="range" data-p="${p}" min="${min}" max="${max}" step="${step}" value="${val}">`;
  const col = (p, val) => `<input type="color" data-p="${p}" value="${hexOf(val)}">`;
  function syncTextArea(o) { const ta = $('#props textarea[data-p=text]'); if (ta && canvas.getActiveObject() === o && document.activeElement !== ta) ta.value = o.text; }

  function renderProps() {
    const el = $('#props'); const o = canvas.getActiveObject();
    if (!o) { el.innerHTML = '<p class="hint">Düzenlemek için tuvalde bir öğeye dokun.</p>'; return; }
    const u = unit(); let h = '<div class="props">';
    if (isText(o)) {
      const ar = ARABIC.has(o.fontFamily);
      h += `<textarea data-p="text" dir="auto">${esc(o.text)}</textarea>`;
      h += row('Font', `<select data-p="fontFamily">${FONTS.map(f => `<option ${f === o.fontFamily ? 'selected' : ''}>${f}</option>`).join('')}</select>`);
      h += row('Boyut', `<input type="number" data-p="fontSize" min="6" max="800" value="${Math.round(o.fontSize * (o.scaleY || 1))}">`);
      h += row('Renk', col('fill', o.fill)) + swatchRow('fill');
      h += row('Kalınlık', `<select data-p="fontWeight">${[400, 500, 600, 700, 800, 900].map(w => `<option ${+o.fontWeight === w || (o.fontWeight === 'bold' && w === 700) ? 'selected' : ''}>${w}</option>`).join('')}</select>`);
      h += row('Hizalama', `<div class="seg">${[['left', 'Sol'], ['center', 'Orta'], ['right', 'Sağ'], ['justify', 'İki yana']].map(([v, l]) => `<button type="button" data-set="textAlign" data-v="${v}" class="${o.textAlign === v ? 'on' : ''}">${l}</button>`).join('')}</div>`);
      h += row('Stil', `<div class="seg"><button type="button" data-toggle="italic" class="${o.fontStyle === 'italic' ? 'on' : ''}"><i>İtalik</i></button><button type="button" data-toggle="underline" class="${o.underline ? 'on' : ''}"><u>Altı çizili</u></button><button type="button" data-toggle="rtl" class="${o.direction === 'rtl' ? 'on' : ''}">Sağdan sola</button></div>`);
      h += row('Satır aralığı', rng('lineHeight', 0.7, 2.5, 0.05, o.lineHeight));
      h += row('Harf aralığı', rng('charSpacing', -100, 800, 10, o.charSpacing));
      if (ar && o.charSpacing) h += '<p class="hint">Arapça metinde harf aralığı harfleri ayırır; 0 bırakmanı öneririm.</p>';
      h += '<div class="grp">' + row('Kontur', col('stroke', o.stroke || '#000000') + rng('strokeWidth', 0, 30 * u, 0.5 * u, o.strokeWidth && o.stroke ? o.strokeWidth : 0));
      h += row('Gölge', `<input type="checkbox" data-toggle="shadow" ${o.shadow ? 'checked' : ''}>`);
      h += row('Vurgu zemini', col('textBackgroundColor', o.textBackgroundColor || '#e9b44a') + `<button type="button" class="ghost sm" data-clear="textBackgroundColor">Yok</button>`) + '</div>';
    } else if (o.type === 'image') {
      const r = (o.hp && o.hp.round) || 0;
      h += row('Köşe yuvarlat', rng('round', 0, 1, 0.05, r));
      h += `<div class="btns"><button type="button" data-act="asBg">Arka plan yap</button><button type="button" data-act="flipX">Yatay çevir</button></div>`;
    } else if (o.type === 'group' && o.hp && o.hp.brand) {
      h += '<p class="hint">Marka öğesi. İçeriği ve konumu Marka sekmesinden değişir; buradan da sürükleyebilirsin.</p>';
    } else if (o.type !== 'activeSelection' && o.type !== 'group') {
      const hasFill = o.type !== 'line';
      if (hasFill) h += row('Dolgu', col('fill', o.fill) + `<button type="button" class="ghost sm" data-clear="fill">Yok</button>`) + swatchRow('fill');
      h += row('Kenar', col('stroke', o.stroke || brand.colors[1]) + rng('strokeWidth', 0, 40 * u, 0.5 * u, o.stroke ? o.strokeWidth : 0));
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

  function applyProp(o, p, v) {
    if (p === 'round') {
      o.hp = { ...(o.hp || {}), round: v };
      o.clipPath = v > 0 ? new fabric.Rect({ width: o.width, height: o.height, rx: Math.min(o.width, o.height) / 2 * v, ry: Math.min(o.width, o.height) / 2 * v, originX: 'center', originY: 'center' }) : null;
      o.dirty = true; return;
    }
    if (p === 'fontSize') { v = v / (o.scaleY || 1); }
    if (p === 'rx') o.set('ry', v);
    if (p === 'strokeWidth' && isText(o)) o.set('paintFirst', 'stroke');
    if (p === 'strokeWidth' && v > 0 && !o.stroke) o.set('stroke', '#000000');
    if (p === 'fontWeight') v = +v;
    o.set(p, v);
  }
  const props = $('#props');
  props.addEventListener('input', async e => {
    const o = canvas.getActiveObject(); const p = e.target.dataset.p; if (!o || !p) return;
    let v = e.target.value; if (e.target.type === 'range' || e.target.type === 'number') v = +v;
    if (p === 'fontFamily') { await ensureFonts([v]); if (ARABIC.has(v)) o.set({ charSpacing: 0 }); }
    applyProp(o, p, v);
    if (isText(o)) o.initDimensions();
    o.setCoords(); canvas.requestRenderAll(); snapSoon();
    if (p === 'fontFamily') renderProps();
  });
  props.addEventListener('click', async e => {
    const o = canvas.getActiveObject(); if (!o) return; const t = e.target.closest('button,input[type=checkbox]'); if (!t) return;
    const d = t.dataset;
    if (d.sw) { o.set(d.sw, d.c); }
    else if (d.set) { o.set(d.set, d.v); }
    else if (d.clear) { o.set(d.clear, d.clear === 'fill' ? 'transparent' : ''); }
    else if (d.toggle === 'italic') o.set('fontStyle', o.fontStyle === 'italic' ? 'normal' : 'italic');
    else if (d.toggle === 'underline') o.set('underline', !o.underline);
    else if (d.toggle === 'rtl') o.set('direction', o.direction === 'rtl' ? 'ltr' : 'rtl');
    else if (d.toggle === 'shadow') o.set('shadow', t.checked ? new fabric.Shadow({ color: 'rgba(0,0,0,.5)', blur: 18 * unit(), offsetX: 0, offsetY: 6 * unit() }) : null);
    else if (d.act) { await act(d.act, o); return; }
    else return;
    if (isText(o)) o.initDimensions();
    o.dirty = true; canvas.requestRenderAll(); snap(); if (!d.toggle || d.toggle !== 'shadow') renderProps();
  });

  async function act(a, o) {
    switch (a) {
      case 'front': canvas.bringForward(o); break;
      case 'back': { const idx = canvas.getObjects().indexOf(o); const min = canvas.getObjects().filter(isBgPart).length; if (idx > min) canvas.sendBackwards(o); break; }
      case 'cx': o.setPositionByOrigin(new fabric.Point(W / 2, o.getCenterPoint().y), 'center', 'center'); break;
      case 'cy': o.setPositionByOrigin(new fabric.Point(o.getCenterPoint().x, H / 2), 'center', 'center'); break;
      case 'dup': return duplicate(o);
      case 'lock': { const l = !o.lockMovementX; o.set({ lockMovementX: l, lockMovementY: l, lockScalingX: l, lockScalingY: l, lockRotation: l, hasControls: !l }); break; }
      case 'del': return removeActive();
      case 'asBg': { const src = o.getSrc(); canvas.remove(o); await setBgImage(src); if (+$('#bgDim').value === 0) { $('#bgDim').value = 0.35; applyBgFilters(); } break; }
      case 'flipX': o.set('flipX', !o.flipX); break;
    }
    o.setCoords(); canvas.requestRenderAll(); snap(); renderProps();
  }
  function duplicate(o) {
    o.clone(c => {
      canvas.discardActiveObject();
      c.set({ left: o.left + 24, top: o.top + 24, evented: true });
      if (c.type === 'activeSelection') { c.canvas = canvas; c.forEachObject(x => canvas.add(x)); c.setCoords(); } else canvas.add(c);
      canvas.setActiveObject(c); canvas.requestRenderAll(); snap();
    }, EXTRA);
  }
  function removeActive() {
    const objs = canvas.getActiveObjects(); if (!objs.length) return;
    canvas.discardActiveObject(); objs.forEach(o => canvas.remove(o)); canvas.requestRenderAll(); snap(); renderProps();
  }

  function renderLayers() {
    const ol = $('#layers'); if (!ol) return;
    const act = canvas.getActiveObjects();
    const objs = userObjects().slice().reverse();
    ol.innerHTML = objs.map(o => {
      const i = canvas.getObjects().indexOf(o);
      const label = isText(o) ? (o.text || '').replace(/\s+/g, ' ').slice(0, 28) : (o.name || o.type);
      return `<li data-i="${i}" class="${act.includes(o) ? 'on' : ''}"><span>${esc(label)}</span><em>${o.lockMovementX ? '🔒 ' : ''}${esc(isText(o) ? (o.name || 'Metin') : '')}</em></li>`;
    }).join('') || '<p class="hint">Henüz öğe yok.</p>';
  }
  $('#layers').onclick = e => { const li = e.target.closest('li'); if (!li) return; const o = canvas.getObjects()[+li.dataset.i]; if (o) { canvas.setActiveObject(o); canvas.requestRenderAll(); renderProps(); renderLayers(); } };

  canvas.on('selection:created', () => { openTab('secili'); });
  canvas.on('selection:updated', () => { renderProps(); renderLayers(); });
  canvas.on('selection:cleared', () => { renderProps(); renderLayers(); });

  // ---------- Klavye ----------
  document.addEventListener('keydown', e => {
    const tag = (document.activeElement || {}).tagName; const typing = /INPUT|TEXTAREA|SELECT/.test(tag);
    const o = canvas.getActiveObject(); const editing = o && o.isEditing;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing && !editing) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !typing && !editing) { e.preventDefault(); redo(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveDesign(false); return; }
    if (typing || editing || !o) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicate(o); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeActive(); return; }
    const step = (e.shiftKey ? 10 : 1);
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (mv) { e.preventDefault(); o.set({ left: o.left + mv[0], top: o.top + mv[1] }); o.setCoords(); canvas.requestRenderAll(); snapSoon(); }
  });
  $('#undo').onclick = undo; $('#redo').onclick = redo;

  // ---------- Tema ----------
  const setTheme = t => { document.documentElement.dataset.theme = t; localStorage.setItem('hp-theme', t); };
  setTheme(localStorage.getItem('hp-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('#theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

  // ---------- Dışa aktarma ----------
  function exportURL(type = 'png', q = 0.92, scale = 1) {
    canvas.discardActiveObject();
    // Tam piksel ölçüsü için geçici olarak %100 boyuta alınır
    canvas.setZoom(1); canvas.setDimensions({ width: W, height: H }, { backstoreOnly: true });
    const url = canvas.toDataURL({ format: type === 'jpg' ? 'jpeg' : 'png', quality: q, multiplier: scale, enableRetinaScaling: false });
    fit(); return url;
  }
  const fileName = t => `huzurpinari-${fmtKey}-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}.${t}`;
  $('#dlBtn').onclick = () => {
    $('#dlInfo').textContent = `${W}×${H} piksel olarak indirilecek.`;
    $('#shareBtn').style.display = navigator.canShare ? '' : 'none';
    $('#dlDialog').showModal();
  };
  $('#dlGo').onclick = () => {
    const t = $('#dlType').value; const a = document.createElement('a');
    a.href = exportURL(t, +$('#dlQ').value); a.download = fileName(t); document.body.appendChild(a); a.click(); a.remove();
    $('#dlDialog').close(); toast('İndirildi');
  };
  $('#shareBtn').onclick = async () => {
    const t = $('#dlType').value; const blob = await (await fetch(exportURL(t, +$('#dlQ').value))).blob();
    const file = new File([blob], fileName(t), { type: blob.type });
    try { if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'Huzur Pınarı' }); else toast('Bu cihaz dosya paylaşmayı desteklemiyor'); }
    catch (e) { /* kullanıcı vazgeçti */ }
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
  $('#newBtn').onclick = async () => { if (userObjects().length && !confirm('Yeni boş tasarım açılsın mı? Kaydedilmemiş değişiklikler taslakta kalmaz.')) return; await applyTemplate('bos'); };

  // ---------- Başlangıç ----------
  fillBrandForm(); renderRecent(); openTab('sablon');
  const saved = await S.get('current').catch(() => null);
  if (saved && saved.json) {
    await setFormat(saved.fmt in FORMATS ? saved.fmt : 'ig_square', false);
    await loadJSON(saved.json); current = { id: saved.id || null, name: saved.name || '' }; resetHistory();
  } else {
    await setFormat('ig_square', false); await applyTemplate('ayet'); resetHistory();
  }
  fit(); renderGuides();
  document.fonts.ready.then(() => { canvas.getObjects().forEach(o => isText(o) && o.initDimensions()); canvas.requestRenderAll(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });

  window.HP = { canvas, setFormat, applyTemplate, exportURL, buildBrand, get W() { return W; }, get H() { return H; } };
})();

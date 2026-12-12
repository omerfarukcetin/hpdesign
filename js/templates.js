// Şablonlar: her şablon seçili boyutun "güvenli alanına" (box) göre yerleşir.
// ctx: { W, H, box, u, fmt, bg(), text(), rect(), star(), line(), stack(), add(), fonts() }
window.HPTemplates = [
  {
    id: 'ayet', name: 'Ayet kartı', sub: 'Arapça + meal',
    preview: 'linear-gradient(180deg,#0f3d36,#0b2621)', ar: 'آية',
    async build(c) {
      await c.fonts(['Amiri', 'Lora', 'Plus Jakarta Sans']);
      const { box, u } = c;
      c.bg('#0f3d36', '#0b2621', 180);
      const pad = 40 * u;
      c.add(c.rect({ left: box.x - pad, top: box.y - pad, width: box.w + pad * 2, height: box.h + pad * 2,
        fill: 'transparent', stroke: '#c48a12', strokeWidth: 3 * u, rx: 28 * u, ry: 28 * u, name: 'Çerçeve' }));
      const items = [
        c.star(26 * u, { fill: '#c48a12', name: 'Yıldız' }),
        c.text('AYET-İ KERİME', { fontSize: 26 * u, fill: '#e9b44a', fontWeight: 700, charSpacing: 300, name: 'Etiket' }),
        c.text('لَا يُكَلِّفُ اللّٰهُ نَفْسًا اِلَّا وُسْعَهَا', { fontFamily: 'Amiri', fontSize: 66 * u, fill: '#ffffff', direction: 'rtl', lineHeight: 1.5, name: 'Arapça' }),
        c.line(140 * u, { stroke: '#c48a12', strokeWidth: 3 * u }),
        c.text('“Allah hiç kimseye gücünün yetmediği bir şey yüklemez.”', { fontFamily: 'Lora', fontStyle: 'italic', fontSize: 40 * u, fill: '#f1e6cc', lineHeight: 1.35, name: 'Meal' }),
        c.text('Bakara Sûresi, 286', { fontSize: 26 * u, fill: '#e9b44a', fontWeight: 600, name: 'Kaynak' }),
      ];
      c.stack(items, 30 * u);
      c.add(...items);
    }
  },
  {
    id: 'hadis', name: 'Hadis kartı', sub: 'Krem zemin',
    preview: 'linear-gradient(180deg,#f4ecda,#e6d7b5)', dark: true,
    async build(c) {
      await c.fonts(['Lora', 'Plus Jakarta Sans', 'Playfair Display']);
      const { box, u } = c;
      c.bg('#f4ecda', '#e6d7b5', 180);
      const items = [
        c.text('“', { fontFamily: 'Playfair Display', fontSize: 180 * u, fill: '#c48a12', lineHeight: 0.8, fontWeight: 700, name: 'Tırnak' }),
        c.text('HADİS-İ ŞERİF', { fontSize: 26 * u, fill: '#0f7f7c', fontWeight: 800, charSpacing: 300, name: 'Etiket' }),
        c.text('Kolaylaştırınız, zorlaştırmayınız; müjdeleyiniz, nefret ettirmeyiniz.', { fontFamily: 'Lora', fontSize: 50 * u, fill: '#2b2620', fontWeight: 600, lineHeight: 1.3, name: 'Hadis' }),
        c.line(120 * u, { stroke: '#c48a12', strokeWidth: 3 * u }),
        c.text('Buhârî, İlim, 11', { fontSize: 26 * u, fill: '#a8641e', fontWeight: 600, name: 'Kaynak' }),
      ];
      c.stack(items, 26 * u);
      c.add(...items);
    }
  },
  {
    id: 'soz', name: 'Güzel söz', sub: 'Gece mavisi',
    preview: 'linear-gradient(160deg,#1c2a4a,#0d1426)',
    async build(c) {
      await c.fonts(['Playfair Display', 'Plus Jakarta Sans']);
      const { box, u } = c;
      c.bg('#1c2a4a', '#0d1426', 160);
      const items = [
        c.text('“', { fontFamily: 'Playfair Display', fontSize: 200 * u, fill: '#e9b44a', lineHeight: 0.75, fontWeight: 700, name: 'Tırnak' }),
        c.text('Buraya güzel bir söz yazın. Kısa ve öz olsun ki gönle dokunsun.', { fontFamily: 'Playfair Display', fontSize: 54 * u, fill: '#ffffff', lineHeight: 1.3, name: 'Söz' }),
        c.text('— Söz sahibi', { fontSize: 28 * u, fill: '#a9b8d3', fontWeight: 600, name: 'Söz sahibi' }),
      ];
      c.stack(items, 30 * u);
      c.add(...items);
    }
  },
  {
    id: 'cuma', name: 'Hayırlı Cumalar', sub: 'Turkuaz',
    preview: 'linear-gradient(160deg,#0f7f7c,#0a4a48)', ar: 'جمعة مباركة',
    async build(c) {
      await c.fonts(['Amiri', 'Cormorant Garamond', 'Plus Jakarta Sans']);
      const { box, u } = c;
      c.bg('#0f7f7c', '#073b3a', 160);
      const items = [
        c.star(34 * u, { fill: '#e9b44a', name: 'Yıldız' }),
        c.text('جُمُعَةٌ مُبَارَكَةٌ', { fontFamily: 'Amiri', fontSize: 64 * u, fill: '#e9b44a', direction: 'rtl', name: 'Arapça' }),
        c.text('Hayırlı Cumalar', { fontFamily: 'Cormorant Garamond', fontSize: 120 * u, fill: '#ffffff', fontWeight: 700, lineHeight: 1, name: 'Başlık' }),
        c.text('Rabbim dualarımızı kabul, gönüllerimizi huzurla doldursun.', { fontSize: 32 * u, fill: '#e6f4f1', fontWeight: 500, lineHeight: 1.4, name: 'Alt metin', widthRatio: 0.8 }),
      ];
      c.stack(items, 28 * u);
      c.add(...items);
    }
  },
  {
    id: 'kandil', name: 'Kandil tebriği', sub: 'Gece moru',
    preview: 'radial-gradient(circle at 50% 30%,#4a1f66,#120620)',
    async build(c) {
      await c.fonts(['Cormorant Garamond', 'Plus Jakarta Sans']);
      const { W, H, box, u } = c;
      c.bg('#4a1f66', '#120620', 'radial');
      // küçük yıldızlar
      const rnd = mulberry(7);
      for (let i = 0; i < 26; i++) {
        c.add(c.star((4 + rnd() * 7) * u, { left: rnd() * W, top: rnd() * H, fill: 'rgba(233,180,74,' + (0.35 + rnd() * 0.5).toFixed(2) + ')', name: 'Yıldız', originX: 'center', originY: 'center' }));
      }
      const items = [
        c.text('Mübarek', { fontFamily: 'Cormorant Garamond', fontStyle: 'italic', fontSize: 64 * u, fill: '#e9b44a', name: 'Üst' }),
        c.text('Kandil Geceniz', { fontFamily: 'Cormorant Garamond', fontSize: 110 * u, fill: '#ffffff', fontWeight: 700, lineHeight: 1, name: 'Başlık' }),
        c.text('Hayırlara vesile olsun', { fontSize: 32 * u, fill: '#e4d6f0', fontWeight: 500, name: 'Alt metin' }),
      ];
      c.stack(items, 22 * u);
      c.add(...items);
    }
  },
  {
    id: 'yt', name: 'YouTube küçük resim', sub: 'Kalın başlık',
    preview: 'linear-gradient(120deg,#0b2621,#0f7f7c)',
    async build(c) {
      await c.fonts(['Montserrat', 'Plus Jakarta Sans']);
      const { box, u } = c;
      c.bg('#0b2621', '#0f7f7c', 120);
      const wide = box.w / box.h > 1.3;
      const tw = wide ? box.w * 0.58 : box.w;
      const t1 = c.text('BAŞLIĞI\nBURAYA YAZ', { fontFamily: 'Montserrat', fontWeight: 900, fontSize: 96 * u, fill: '#ffffff', lineHeight: 0.98,
        stroke: '#000000', strokeWidth: 3 * u, paintFirst: 'stroke', textAlign: 'left', originX: 'left', width: tw, name: 'Başlık',
        shadow: new fabric.Shadow({ color: 'rgba(0,0,0,.55)', blur: 18 * u, offsetY: 6 * u }) });
      const t2 = c.text(' VURGU KELİME ', { fontFamily: 'Montserrat', fontWeight: 900, fontSize: 64 * u, fill: '#1a140e', textBackgroundColor: '#e9b44a',
        textAlign: 'left', originX: 'left', width: tw, name: 'Vurgu' });
      c.stack([t1, t2], 22 * u, wide ? 'left' : 'center', wide ? { x: box.x, y: box.y, w: tw, h: box.h } : box);
      if (!wide) { t1.set({ textAlign: 'center' }); t2.set({ textAlign: 'center' }); }
      const ph = wide
        ? c.rect({ left: box.x + box.w * 0.64, top: box.y + box.h * 0.08, width: box.w * 0.36, height: box.h * 0.84, rx: 24 * u, ry: 24 * u,
            fill: 'rgba(255,255,255,0.08)', stroke: '#e9b44a', strokeWidth: 3 * u, strokeDashArray: [14 * u, 10 * u], name: 'Görsel alanı' })
        : null;
      c.add(t1, t2);
      if (ph) {
        c.add(ph);
        const pt = c.text('Görsel ekle\n(Görsel sekmesi)', { fontSize: 26 * u, fill: '#f1e6cc', fontWeight: 600, width: ph.width * 0.9, name: 'Görsel notu' });
        pt.set({ left: ph.left + ph.width / 2, top: ph.top + ph.height / 2 - pt.height / 2 });
        c.add(pt);
      }
    }
  },
  {
    id: 'kanal', name: 'Kanal kapağı', sub: 'Marka + slogan',
    preview: 'linear-gradient(90deg,#0b2621,#0f3d36,#0b2621)',
    async build(c) {
      await c.fonts(['Cormorant Garamond', 'Plus Jakarta Sans']);
      const { u } = c;
      c.bg('#0b2621', '#0f3d36', 90);
      const items = [
        c.text(c.brand.name || 'Huzur Pınarı', { fontFamily: 'Cormorant Garamond', fontWeight: 700, fontSize: 130 * u, fill: '#ffffff', lineHeight: 1, name: 'Kanal adı' }),
        c.line(160 * u, { stroke: '#c48a12', strokeWidth: 3 * u }),
        c.text('Huzur veren sesler, gönle dokunan sözler', { fontSize: 36 * u, fill: '#e9b44a', fontWeight: 600, name: 'Slogan' }),
      ];
      c.stack(items, 22 * u);
      c.add(...items);
    }
  },
  {
    id: 'bos', name: 'Boş tuval', sub: 'Sıfırdan başla',
    preview: '#ffffff', dark: true,
    async build(c) { c.bgColor('#ffffff'); }
  },
];

function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

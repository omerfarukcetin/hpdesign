// Şablonlar seçili boyutun güvenli alanına (box) göre yerleşir.
// İçerik alanları: c.f(alan, örnek) → kullanıcı metni (yoksa örnek). c.d(örnek) → yalnız örnek modunda görünür.
// Metinde *yıldız* arasındaki kısım vurgulanır. c.text('') null döner; stack/add null'ları atlar.
// role: ink (ana yazı), accent (vurgu), soft (ikincil), onDeco (zemin üstü yazı)
const SERIF = 'Merriweather', DISPLAY = 'Montserrat';

window.HPTemplates = [
  // ---------- Huzur Pınarı gönderi stilleri ----------
  {
    id: 'doga_soz', name: 'Doğa + fırça vurgu', sub: 'Sisli dağ, bordo fırça',
    preview: 'linear-gradient(180deg,#8fb3d9,#fbe3b8 55%,#7d6a78)', dark: true,
    async build(c) {
      await c.fonts([SERIF]);
      const { u, box } = c;
      await c.scene('daglar'); c.overlay('#fff8ea', 'merkez', 0.6);
      const ink = '#0f2e2a', mar = '#7a1a22';
      const items = [
        c.text(c.f('ust', ''), { fontFamily: SERIF, fontWeight: 700, fontStyle: 'italic', fontSize: 44 * u, fill: mar, role: 'accent' }),
        c.text(c.f('metin', 'Şeytandan korunmanın\nçaresi, *bir din kardeşi ile*'), { fontFamily: SERIF, fontWeight: 900, fontSize: 73 * u, fill: ink, em: mar, lineHeight: 1.12, role: 'ink' }),
        c.text(c.f('vurgu', 'beraber olmaya bağlıdır.'), { fontFamily: SERIF, fontWeight: 900, fontStyle: 'italic', fontSize: 73 * u, fill: '#fff6dc', role: 'onDeco', deco: { style: 'firca', color: mar } }),
        c.divider(box.w * 0.6),
        c.text(c.f('alt', 'Onunla beraber olduğun anda\nçember içine alınırsın,\nkoruma altındasın.'), { fontFamily: SERIF, fontWeight: 700, fontSize: 57 * u, fill: ink, em: mar, lineHeight: 1.15, role: 'ink' }),
        c.text(c.f('kapanis', 'Ama yalnızken,\nbunun garantisi verilemez.'), { fontFamily: SERIF, fontWeight: 900, fontStyle: 'italic', fontSize: 57 * u, fill: mar, lineHeight: 1.12, role: 'accent', deco: { style: 'firca', color: '#f6e7c4' } }),
        c.text(c.f('kaynak', ''), { fontFamily: SERIF, fontStyle: 'italic', fontSize: 36 * u, fill: '#3b4a46', role: 'soft' }),
      ];
      c.stack(items, 30 * u, 'center', c.area(0, 0.92)); c.add(...items);
    }
  },
  {
    id: 'gece_etiket', name: 'Gece + etiketler', sub: 'Hilal, kartuş, fırça',
    preview: 'linear-gradient(180deg,#0b1730,#1d4a66 70%,#e9c48a)', ar: '☾',
    async build(c) {
      await c.fonts([SERIF]);
      const { u, box } = c;
      await c.scene('gece');
      const cream = '#fff6dc', sh = c.shadow(0.5);
      const items = [
        c.text(c.f('ust', 'Regâib demek,'), { fontFamily: SERIF, fontWeight: 900, fontSize: 62 * u, fill: cream, role: 'ink', shadow: sh }),
        c.text(c.f('vurgu', 'ragibetler demektir.'), { fontFamily: SERIF, fontWeight: 900, fontStyle: 'italic', fontSize: 60 * u, fill: '#0f2e2a', role: 'onDeco', deco: { style: 'etiket', color: '#f3c64e' } }),
        c.text(c.d('Ragibet demek,'), { fontFamily: SERIF, fontWeight: 900, fontSize: 62 * u, fill: cream, role: 'ink', shadow: sh }),
        c.text(c.d('umumi afv demektir.'), { fontFamily: SERIF, fontWeight: 900, fontStyle: 'italic', fontSize: 60 * u, fill: cream, role: 'onDeco', deco: { style: 'etiket', color: '#7a1a22' } }),
        c.divider(box.w * 0.6, 'lale'),
        c.text(c.f('metin', 'Allahü teala Receb ayına\nçok kıymet veriyor.\nBu ayın ilk cuma gecesine\n*Regaib denir.*'), { fontFamily: SERIF, fontWeight: 700, fontSize: 49 * u, fill: '#0f2e2a', em: { fill: '#7a1a22', fontWeight: 900, fontStyle: 'italic' }, lineHeight: 1.15, role: 'ink', deco: { style: 'kartus', color: '#fbf4e4' } }),
        c.text(c.f('kapanis', 'Umumi afv yani...\nO gece afv dileyenleri\n*Allahü teala afv edecek.*'), { fontFamily: SERIF, fontWeight: 900, fontStyle: 'italic', fontSize: 52 * u, fill: '#ffffff', em: '#f3c64e', lineHeight: 1.12, role: 'onDeco', deco: { style: 'firca', color: '#123a4a' } }),
        c.text(c.f('kaynak', ''), { fontFamily: SERIF, fontStyle: 'italic', fontSize: 36 * u, fill: '#f6d27a', role: 'accent' }),
      ];
      c.stack(items, 26 * u, 'center', c.area(0, 0.93)); c.add(...items);
    }
  },
  {
    id: 'bordo_hadis', name: 'Bordo çerçeve', sub: 'Kartuş + fırça',
    preview: 'radial-gradient(circle,#8c1d2a,#2a0509)', ar: '❦',
    async build(c) {
      await c.fonts([SERIF]);
      const { u } = c;
      await c.scene('bordo'); c.brandColor('#7a1a22');
      const fr = c.area(0.02, 0.9);
      const frame = c.frame(fr.w + 60 * u, fr.h + 40 * u); frame.set({ left: fr.x + fr.w / 2, top: fr.y + fr.h / 2 }); c.add(frame);
      const dark = '#2b0d10';
      const items = [
        c.tulip(70 * u, '#9b2335'),
        c.text(c.f('ust', 'Efendimiz Muhammed\n*“aleyhisselâm”* buyurdular ki;'), { fontFamily: SERIF, fontWeight: 700, fontSize: 47 * u, fill: '#3a1810', em: { fontStyle: 'italic' }, lineHeight: 1.15, role: 'ink' }),
        c.divider(fr.w * 0.7),
        c.text(c.f('metin', '“Kolaylaştırınız,'), { fontFamily: SERIF, fontWeight: 900, fontSize: 78 * u, fill: dark, em: '#7a1a22', lineHeight: 1.1, role: 'ink' }),
        c.text(c.f('vurgu', 'zorlaştırmayınız;'), { fontFamily: SERIF, fontWeight: 900, fontSize: 75 * u, fill: '#fff1c9', role: 'onDeco', deco: { style: 'firca', color: '#7a1a22' } }),
        c.text(c.f('alt', 'müjdeleyiniz, nefret\nettirmeyiniz.”'), { fontFamily: SERIF, fontWeight: 900, fontSize: 70 * u, fill: dark, em: '#7a1a22', lineHeight: 1.1, role: 'ink' }),
        c.text(c.f('kapanis', ''), { fontFamily: SERIF, fontWeight: 900, fontStyle: 'italic', fontSize: 52 * u, fill: '#7a1a22', em: '#2b0d10', lineHeight: 1.1, role: 'accent' }),
        c.divider(fr.w * 0.7),
        c.text(c.f('kaynak', ''), { fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 36 * u, fill: '#7a1a22', role: 'accent' }),
      ];
      c.stack(items, 20 * u, 'center', { x: fr.x, y: fr.y + 10 * u, w: fr.w, h: fr.h - 20 * u }); c.add(...items);
    }
  },
  {
    id: 'cerceve_hadis', name: 'Çerçeveli hadis', sub: 'Krem kartuş, etiketler',
    preview: 'linear-gradient(180deg,#f6c98a,#fbf4e4 40%,#c9a7a0)', dark: true,
    async build(c) {
      await c.fonts([SERIF]);
      const { u } = c;
      await c.scene('daglar');
      const fr = c.area(0.02, 0.9);
      const frame = c.frame(fr.w + 50 * u, fr.h + 30 * u); frame.set({ left: fr.x + fr.w / 2, top: fr.y + fr.h / 2 }); c.add(frame);
      const ink = '#0f2e2a', T = (t, o = {}) => c.text(t, { fontFamily: SERIF, fontWeight: 900, fontSize: 68 * u, fill: ink, em: '#7a1a22', lineHeight: 1.1, role: 'ink', ...o });
      const lab = (t, col) => T(t, { fontStyle: 'italic', fontSize: 60 * u, fill: '#fff1c9', role: 'onDeco', deco: { style: 'etiket', color: col } });
      const items = [
        c.tulip(56 * u),
        T(c.f('ust', '')),
        T(c.f('metin', 'Kadınlara ancak')),
        lab(c.f('vurgu', 'asâlet ve şeref sâhibi'), '#7a1a22'),
        T(c.f('alt', 'kimse değer verir.')),
        T(c.f('kapanis', ''), { fontStyle: 'italic', fill: '#7a1a22', em: ink }),
        c.divider(fr.w * 0.7),
        T(c.d('Onları ancak')),
        lab(c.d('kötü ve aşağılık'), '#0f3d36'),
        T(c.d('kimseler hor görür.')),
        T(c.f('kaynak', 'Hadîs-i Şerif'), { fontStyle: 'italic', fontWeight: 700, fontSize: 36 * u, fill: '#7a1a22', role: 'accent', deco: { style: 'hap', color: '#fbf4e4' } }),
      ];
      c.stack(items, 18 * u, 'center', fr); c.add(...items);
    }
  },
  {
    id: 'liste', name: 'Numaralı liste', sub: '1. 2. 3. maddeler',
    preview: 'linear-gradient(180deg,#9fc0e0,#fbe3b8 60%,#4f4a5a)', dark: true,
    async build(c) {
      await c.fonts([SERIF]);
      const { u, box } = c;
      await c.scene('daglar'); c.overlay('#fff8ea', 'merkez', 0.5);
      const ink = '#0f2e2a', mar = '#7a1a22';
      const head = [
        c.text(c.f('ust', 'Ebû Bekr-i Sıddık\n*“radıyallahü anh”,*'), { fontFamily: SERIF, fontWeight: 900, fontStyle: 'italic', fontSize: 57 * u, fill: '#fff1c9', em: { fontWeight: 700 }, lineHeight: 1.05, role: 'onDeco', deco: { style: 'etiket', color: '#0f3d36' } }),
        c.text(c.f('metin', 'peygamberlerden sonra'), { fontFamily: SERIF, fontWeight: 900, fontSize: 60 * u, fill: ink, em: mar, role: 'ink' }),
        c.text(c.f('vurgu', 'insanların birincisidir.'), { fontFamily: SERIF, fontWeight: 900, fontStyle: 'italic', fontSize: 68 * u, fill: mar, role: 'accent', deco: { style: 'firca', color: '#f6e7c4' } }),
        c.divider(box.w * 0.6),
        c.text(c.f('alt', 'Üç özelliği vardır.'), { fontFamily: SERIF, fontWeight: 700, fontStyle: 'italic', fontSize: 47 * u, fill: '#fff1c9', role: 'onDeco', deco: { style: 'hap', color: '#0f3d36' } }),
      ];
      const list = c.f('maddeler', '*Birincisi,* ilk iman edendi.\\nYani tereddütsüz iman etti.\n*İkincisi,* çok zengindi,\\nmalının hepsini verdi.\n*Üçüncüsü,* canını ortaya koydu.')
        .split('\n').map(s => s.trim()).filter(Boolean).slice(0, 6).map(s => s.replace(/\\n/g, '\n'));
      const rows = list.map((t, i) => c.numbered(i + 1, t, { ink, em: mar }));
      c.stack([...head, ...rows], 20 * u, 'center', c.area(0, 0.93)); c.add(...head); rows.forEach(r => r.place());
    }
  },
  {
    id: 'sade_soz', name: 'Sade söz', sub: 'Yumuşak koyu kutu',
    preview: 'linear-gradient(180deg,#f4b37a,#6d8a5a)',
    async build(c) {
      await c.fonts([SERIF]);
      const { u, box } = c;
      await c.scene('daglar');
      const items = [
        c.text(c.f('metin', '“Yılanın fıtratında sokmak var diye\nbiz ona su vermemezlik yapmayacağız.\n*Biz iyi olmaya devam edeceğiz.”*'), { fontFamily: SERIF, fontWeight: 400, fontSize: 49 * u, fill: '#ffffff', em: { fontWeight: 900, fontStyle: 'italic' }, lineHeight: 1.35, role: 'onDeco', deco: { style: 'kutu', color: '#0f2e1a' } }),
        c.text(c.f('kaynak', ''), { fontFamily: SERIF, fontStyle: 'italic', fontSize: 36 * u, fill: '#ffffff', role: 'onDeco', shadow: c.shadow(0.6) }),
        c.twoLines(box.w * 0.34, '#ffffff'),
      ];
      c.stack(items, 36 * u, 'center', { x: box.x, y: box.y + box.h * 0.15, w: box.w, h: box.h * 0.55 }); c.add(...items);
    }
  },
  {
    id: 'kitap', name: 'Kitap / alıntı', sub: 'Krem tezhip',
    preview: 'linear-gradient(180deg,#fffaf0,#e6d3ad)', dark: true,
    async build(c) {
      await c.fonts([SERIF]);
      const { u, box } = c;
      await c.scene('krem');
      const tall = box.h > box.w * 1.3;
      const top = tall ? { x: box.x, y: box.y, w: box.w, h: box.h * 0.5 } : box;
      const items = [
        c.text(c.f('ust', ''), { fontFamily: SERIF, fontWeight: 700, fontStyle: 'italic', fontSize: 42 * u, fill: '#7a1a22', role: 'accent' }),
        c.text(c.f('metin', 'Bir asırdan beri islâmiyyetin garîb olması ve son zamanlarda büsbütün uzaklaşarak, dünyânın küfür ve irtidâd karanlığı ile kaplanması, hep islâm nimetlerinin kıymetlerini bilmeyip, onlara şükür etmemenin, arka çevirmenin netîcesidir.'), { fontFamily: SERIF, fontWeight: 400, fontSize: 44 * u, fill: '#2b2620', em: { fill: '#7a1a22', fontStyle: 'italic', fontWeight: 700 }, lineHeight: 1.4, role: 'ink', widthRatio: 0.82 }),
        c.divider(box.w * 0.6, 'lale'),
        c.text(c.f('kaynak', 'Tam İlmihâl Se\'âdet-i Ebediyye'), { fontFamily: SERIF, fontWeight: 400, fontSize: 42 * u, fill: '#3a1810', role: 'ink', deco: { style: 'hap', color: '#fbf4e4' } }),
      ];
      c.stack(items, 30 * u, 'center', top); c.add(...items);
      if (tall) {
        const ph = c.rect({ left: c.W / 2, top: box.y + box.h * 0.56, originX: 'center', width: box.w * 0.6, height: box.h * 0.4, rx: 18 * u, ry: 18 * u, fill: 'rgba(122,26,34,.06)', stroke: '#c89a3c', strokeWidth: 3 * u, strokeDashArray: [14 * u, 10 * u], name: 'Görsel alanı' });
        const pt = c.text('Kitap görselini\nburaya ekle', { fontSize: 36 * u, fill: '#a8641e', fontWeight: 600, name: 'Görsel notu', role: 'soft' });
        pt.set({ left: c.W / 2, top: ph.top + ph.height / 2 - pt.height / 2 });
        c.add(ph, pt);
      }
    }
  },
  // ---------- YouTube küçük resim ----------
  {
    id: 'yt_kalin', name: 'YouTube: kalın vurgu', sub: 'Sarı/kırmızı fırça, bölüm no',
    preview: 'linear-gradient(120deg,#1a2a4a,#f08a4b)',
    async build(c) {
      await c.fonts([DISPLAY]);
      const { u, box, W } = c;
      await c.scene('gunbatimi');
      const wide = box.w / box.h > 1.3, area = wide ? { x: box.x - 20 * u, y: box.y, w: box.w * 0.66, h: box.h } : box;
      const big = (t, o = {}) => c.text(c.up(t), { fontFamily: DISPLAY, fontWeight: 900, fontSize: 92 * u, fill: '#ffffff', stroke: '#000000', strokeWidth: 4 * u, paintFirst: 'stroke', lineHeight: 0.95, role: 'ink', shadow: c.shadow(0.7), fit: area.w * 0.92, ...o });
      const items = [
        big(c.f(['yt1', 'ust'], 'Bir insana')),
        big(c.f(['yt2', 'vurgu'], 'Değer vermek'), { fontSize: 74 * u, fill: '#111111', stroke: null, strokeWidth: 0, shadow: null, role: 'onDeco', deco: { style: 'firca', color: '#ffd21f' } }),
        big(c.f(['yt3', 'metin'], 'Onun hayatını'), { fontSize: 80 * u }),
        big(c.f(['yt4', 'kapanis'], 'Değiştirir!'), { fontSize: 104 * u, gold: true, stroke: '#5c0a0a', strokeWidth: 3 * u, role: 'gold', deco: { style: 'firca', color: '#c0141a' } }),
      ];
      c.stack(items, 18 * u, 'center', area); c.add(...items);
      const ep = c.text(c.f('no', '195'), { fontFamily: DISPLAY, fontWeight: 900, fontStyle: 'italic', fontSize: 56 * u, fill: '#ffffff', name: 'Bölüm no', role: 'onDeco', deco: { style: 'serit', color: '#c0141a' }, width: 200 * u });
      if (ep) { ep.set({ originX: 'right', originY: 'top', left: W - 50 * u, top: 40 * u }); c.add(ep); }
    }
  },
  {
    id: 'yt_altin', name: 'YouTube: altın başlık', sub: 'Etiket + yaldız',
    preview: 'linear-gradient(180deg,#0b2a33,#f08a4b 80%,#2f3a36)',
    async build(c) {
      await c.fonts([DISPLAY, SERIF]);
      const { u } = c;
      await c.scene('gunbatimi'); c.overlay('#000000', 'ust', 0.45);
      const items = [
        c.text(c.f('no', '208'), { fontFamily: SERIF, fontWeight: 900, fontSize: 40 * u, fill: '#fff1c9', name: 'Bölüm no', role: 'onDeco', deco: { style: 'etiket', color: '#0f3d36' } }),
        c.text(c.up(c.f(['yt1', 'ust'], 'İnsanı yücelten')), { fit: c.box.w, fontFamily: DISPLAY, fontWeight: 900, fontSize: 88 * u, fill: '#ffffff', stroke: '#000000', strokeWidth: 3 * u, paintFirst: 'stroke', role: 'ink', shadow: c.shadow(0.7) }),
        c.text(c.up(c.f(['yt2', 'vurgu'], 'İki büyük')), { fit: c.box.w * 0.85, fontFamily: DISPLAY, fontWeight: 900, fontSize: 80 * u, fill: '#111111', role: 'onDeco', deco: { style: 'etiket', color: '#f3c64e' } }),
        c.text(c.up(c.f(['yt4', 'yt3', 'kapanis'], 'Haslet!')), { fit: c.box.w, fontFamily: DISPLAY, fontWeight: 900, fontSize: 150 * u, gold: true, stroke: '#5c3604', strokeWidth: 3 * u, paintFirst: 'stroke', lineHeight: 0.9, role: 'gold', shadow: c.shadow(0.8) }),
      ];
      c.stack(items, 16 * u); c.add(...items);
    }
  },
  // ---------- Klasik kartlar ----------
  {
    id: 'ayet', name: 'Ayet kartı', sub: 'Arapça + meal',
    preview: 'linear-gradient(180deg,#0f3d36,#0b2621)', ar: 'آية',
    async build(c) {
      await c.fonts(['Amiri', 'Lora', 'Plus Jakarta Sans']);
      const { box, u } = c;
      c.bg('#0f3d36', '#0b2621', 180); await c.pattern('yildiz', '#e9b44a', 0.07);
      const pad = 40 * u;
      c.add(c.rect({ left: box.x - pad, top: box.y - pad, width: box.w + pad * 2, height: box.h + pad * 2, fill: 'transparent', stroke: '#c48a12', strokeWidth: 3 * u, rx: 28 * u, ry: 28 * u, name: 'Çerçeve', role: 'frame' }));
      const items = [
        c.star(26 * u, { fill: '#c48a12', role: 'accent' }),
        c.text(c.f('ust', 'AYET-İ KERİME'), { fontSize: 26 * u, fill: '#e9b44a', fontWeight: 700, charSpacing: 300, name: 'Etiket', role: 'accent' }),
        c.text(c.f('arapca', 'لَا يُكَلِّفُ اللّٰهُ نَفْسًا اِلَّا وُسْعَهَا'), { fontFamily: 'Amiri', fontSize: 66 * u, fill: '#ffffff', direction: 'rtl', lineHeight: 1.5, name: 'Arapça', role: 'ink' }),
        c.line(140 * u, { stroke: '#c48a12', strokeWidth: 3 * u, role: 'accent' }),
        c.text(c.f('metin', '“Allah hiç kimseye gücünün yetmediği bir şey yüklemez.”'), { fontFamily: 'Lora', fontStyle: 'italic', fontSize: 40 * u, fill: '#f1e6cc', em: '#e9b44a', lineHeight: 1.35, name: 'Meal', role: 'soft' }),
        c.text(c.f('kaynak', 'Bakara Sûresi, 286'), { fontSize: 26 * u, fill: '#e9b44a', fontWeight: 600, name: 'Kaynak', role: 'accent' }),
      ];
      c.stack(items, 30 * u); c.add(...items);
    }
  },
  {
    id: 'gece_ayet', name: 'Gece camii', sub: 'Sahne + ayet',
    preview: 'linear-gradient(180deg,#070d1f,#10264a 60%,#1d5b6b)', ar: '☾',
    async build(c) {
      await c.fonts(['Amiri', 'Lora', 'Plus Jakarta Sans']);
      const { box, u } = c;
      await c.scene('gece');
      const items = [
        c.text(c.f('ust', ''), { fontSize: 26 * u, fill: '#f6d27a', fontWeight: 700, charSpacing: 250, role: 'accent' }),
        c.text(c.f('arapca', 'أَلَا بِذِكْرِ اللّٰهِ تَطْمَئِنُّ الْقُلُوبُ'), { fontFamily: 'Amiri', fontSize: 62 * u, fill: '#ffffff', direction: 'rtl', lineHeight: 1.5, name: 'Arapça', role: 'ink', shadow: c.shadow(0.5) }),
        c.text(c.f('metin', '“Bilesiniz ki kalpler ancak Allah’ı anmakla huzur bulur.”'), { fontFamily: 'Lora', fontStyle: 'italic', fontSize: 38 * u, fill: '#f1e6cc', em: '#f6d27a', lineHeight: 1.35, name: 'Meal', role: 'soft' }),
        c.text(c.f('kaynak', 'Ra‘d Sûresi, 28'), { fontSize: 26 * u, fill: '#f6d27a', fontWeight: 600, name: 'Kaynak', role: 'accent' }),
      ];
      c.stack(items, 26 * u, 'center', { x: box.x, y: box.y, w: box.w, h: box.h * 0.62 }); c.add(...items);
    }
  },
  {
    id: 'mihrap', name: 'Mihrap duası', sub: 'Kemer sahnesi',
    preview: 'radial-gradient(ellipse at 50% 80%,#6b5a2a,#123d38 55%,#081b19)', ar: 'دعاء',
    async build(c) {
      await c.fonts(['Cormorant Garamond', 'Plus Jakarta Sans']);
      const { box, u } = c;
      await c.scene('mihrap');
      const items = [
        c.text(c.f('ust', 'DUA'), { fontSize: 24 * u, fill: '#e9b44a', fontWeight: 800, charSpacing: 500, name: 'Etiket', role: 'accent' }),
        c.text(c.f('metin', 'Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver.'), { fontFamily: 'Cormorant Garamond', fontSize: 54 * u, fontWeight: 700, fill: '#ffffff', em: '#e9b44a', lineHeight: 1.2, name: 'Dua', role: 'ink', widthRatio: 0.7 }),
        c.text(c.f('kaynak', 'Bakara Sûresi, 201'), { fontSize: 24 * u, fill: '#f1e6cc', fontWeight: 600, name: 'Kaynak', role: 'soft' }),
      ];
      c.stack(items, 24 * u, 'center', { x: box.x + box.w * 0.12, y: box.y + box.h * 0.22, w: box.w * 0.76, h: box.h * 0.7 }); c.add(...items);
    }
  },
  {
    id: 'hadis', name: 'Hadis (sade)', sub: 'Krem zemin',
    preview: 'linear-gradient(180deg,#f4ecda,#e6d7b5)', dark: true,
    async build(c) {
      await c.fonts(['Lora', 'Plus Jakarta Sans', 'Playfair Display']);
      const { u } = c;
      c.bg('#f4ecda', '#e6d7b5', 180); await c.pattern('kafes', '#a8641e', 0.08);
      const items = [
        c.text('“', { fontFamily: 'Playfair Display', fontSize: 180 * u, fill: '#c48a12', lineHeight: 0.8, fontWeight: 700, name: 'Tırnak', role: 'accent' }),
        c.text(c.f('ust', 'HADİS-İ ŞERİF'), { fontSize: 26 * u, fill: '#0f7f7c', fontWeight: 800, charSpacing: 300, name: 'Etiket', role: 'accent' }),
        c.text(c.f('metin', 'Kolaylaştırınız, zorlaştırmayınız; müjdeleyiniz, nefret ettirmeyiniz.'), { fontFamily: 'Lora', fontSize: 50 * u, fill: '#2b2620', fontWeight: 600, em: '#a8641e', lineHeight: 1.3, name: 'Hadis', role: 'ink' }),
        c.line(120 * u, { stroke: '#c48a12', strokeWidth: 3 * u, role: 'accent' }),
        c.text(c.f('kaynak', 'Buhârî, İlim, 11'), { fontSize: 26 * u, fill: '#a8641e', fontWeight: 600, name: 'Kaynak', role: 'soft' }),
      ];
      c.stack(items, 26 * u); c.add(...items);
    }
  },
  {
    id: 'cuma', name: 'Hayırlı Cumalar', sub: 'Turkuaz',
    preview: 'linear-gradient(160deg,#0f7f7c,#0a4a48)', ar: 'جمعة مباركة',
    async build(c) {
      await c.fonts(['Amiri', 'Cormorant Garamond', 'Plus Jakarta Sans']);
      const { u } = c;
      c.bg('#0f7f7c', '#073b3a', 160); await c.pattern('rozet', '#ffffff', 0.07);
      const items = [
        c.star(34 * u, { fill: '#e9b44a', role: 'accent' }),
        c.text(c.f('arapca', 'جُمُعَةٌ مُبَارَكَةٌ'), { fontFamily: 'Amiri', fontSize: 64 * u, fill: '#e9b44a', direction: 'rtl', name: 'Arapça', role: 'accent' }),
        c.text(c.f('ust', 'Hayırlı Cumalar'), { fontFamily: 'Cormorant Garamond', fontSize: 120 * u, fill: '#ffffff', fontWeight: 700, lineHeight: 1, name: 'Başlık', role: 'ink' }),
        c.text(c.f('metin', 'Rabbim dualarımızı kabul, gönüllerimizi huzurla doldursun.'), { fontSize: 32 * u, fill: '#e6f4f1', fontWeight: 500, em: '#f3d27a', lineHeight: 1.4, name: 'Alt metin', widthRatio: 0.8, role: 'soft' }),
      ];
      c.stack(items, 28 * u); c.add(...items);
    }
  },
  {
    id: 'kandil', name: 'Kandil tebriği', sub: 'Fenerler',
    preview: 'radial-gradient(circle at 50% 30%,#4a1f66,#120620)',
    async build(c) {
      await c.fonts(['Cormorant Garamond', 'Plus Jakarta Sans']);
      const { box, u } = c;
      await c.scene('kandiller');
      const items = [
        c.text(c.f('ust', 'Mübarek'), { fontFamily: 'Cormorant Garamond', fontStyle: 'italic', fontSize: 64 * u, fill: '#e9b44a', name: 'Üst', role: 'accent' }),
        c.text(c.f('vurgu', 'Kandil Geceniz'), { fontFamily: 'Cormorant Garamond', fontSize: 110 * u, fill: '#ffffff', fontWeight: 700, lineHeight: 1, name: 'Başlık', role: 'ink' }),
        c.text(c.f('metin', 'Hayırlara vesile olsun'), { fontSize: 32 * u, fill: '#e4d6f0', fontWeight: 500, em: '#e9b44a', name: 'Alt metin', role: 'soft' }),
      ];
      c.stack(items, 22 * u, 'center', { x: box.x, y: box.y + box.h * 0.35, w: box.w, h: box.h * 0.65 }); c.add(...items);
    }
  },
  {
    id: 'soz', name: 'Güzel söz', sub: 'Gece mavisi',
    preview: 'linear-gradient(160deg,#1c2a4a,#0d1426)',
    async build(c) {
      await c.fonts(['Playfair Display', 'Plus Jakarta Sans']);
      const { u } = c;
      c.bg('#1c2a4a', '#0d1426', 160); await c.pattern('sekizgen', '#e9b44a', 0.06);
      const items = [
        c.text('“', { fontFamily: 'Playfair Display', fontSize: 200 * u, fill: '#e9b44a', lineHeight: 0.75, fontWeight: 700, name: 'Tırnak', role: 'accent' }),
        c.text(c.f('metin', 'Buraya güzel bir söz yazın. *Kısa ve öz* olsun ki gönle dokunsun.'), { fontFamily: 'Playfair Display', fontSize: 54 * u, fill: '#ffffff', em: '#e9b44a', lineHeight: 1.3, name: 'Söz', role: 'ink' }),
        c.text(c.f('kaynak', '— Söz sahibi'), { fontSize: 28 * u, fill: '#a9b8d3', fontWeight: 600, name: 'Söz sahibi', role: 'soft' }),
      ];
      c.stack(items, 30 * u); c.add(...items);
    }
  },
  {
    id: 'kanal', name: 'Kanal kapağı', sub: 'Marka + slogan',
    preview: 'linear-gradient(90deg,#0b2621,#0f3d36,#0b2621)', noBrand: true,
    async build(c) {
      await c.fonts(['Cormorant Garamond', 'Plus Jakarta Sans']);
      const { u } = c;
      c.bg('#0b2621', '#0f3d36', 90); await c.pattern('yildiz', '#e9b44a', 0.06);
      const items = [
        c.text(c.f('ust', c.brand.name || 'Huzur Pınarı'), { fontFamily: 'Cormorant Garamond', fontWeight: 700, fontSize: 130 * u, fill: '#ffffff', lineHeight: 1, name: 'Kanal adı', role: 'ink' }),
        c.divider(420 * u),
        c.text(c.f('metin', 'Huzur veren sesler, gönle dokunan sözler'), { fontSize: 36 * u, fill: '#e9b44a', fontWeight: 600, name: 'Slogan', role: 'accent' }),
      ];
      c.stack(items, 22 * u); c.add(...items);
    }
  },
  {
    id: 'bos', name: 'Boş tuval', sub: 'Sıfırdan başla',
    preview: '#ffffff', dark: true, noBrand: true, noPreview: true,
    async build(c) { c.bgColor('#ffffff'); }
  },
];

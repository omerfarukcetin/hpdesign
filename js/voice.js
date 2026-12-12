/* Seslendirme (Gemini TTS) ve görsel + ses → video. Satır İzi'deki yöntemin aynısı. */
(() => {
  const API = 'https://generativelanguage.googleapis.com/v1beta';
  const KEY = 'hp-gemini-key';
  const getKey = () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } };
  const setKey = k => { try { localStorage.setItem(KEY, k.trim()); } catch { } };

  const VOICES = [
    { id: 'Sulafat', label: 'Sıcak', g: 'k' }, { id: 'Kore', label: 'Net, kararlı', g: 'k' }, { id: 'Vindemiatrix', label: 'Yumuşak, nazik', g: 'k' },
    { id: 'Achernar', label: 'Hafif, alçak', g: 'k' }, { id: 'Gacrux', label: 'Olgun', g: 'k' }, { id: 'Despina', label: 'Akıcı', g: 'k' },
    { id: 'Erinome', label: 'Berrak', g: 'k' }, { id: 'Aoede', label: 'Ferah', g: 'k' }, { id: 'Callirrhoe', label: 'Rahat', g: 'k' },
    { id: 'Leda', label: 'Genç', g: 'k' }, { id: 'Zephyr', label: 'Parlak', g: 'k' },
    { id: 'Charon', label: 'Sakin, bilgilendirici', g: 'e' }, { id: 'Orus', label: 'Tok', g: 'e' }, { id: 'Iapetus', label: 'Berrak', g: 'e' },
    { id: 'Algieba', label: 'Akıcı', g: 'e' }, { id: 'Schedar', label: 'Dengeli', g: 'e' }, { id: 'Sadaltager', label: 'Bilgili', g: 'e' },
    { id: 'Rasalgethi', label: 'Anlatıcı', g: 'e' }, { id: 'Alnilam', label: 'Kararlı', g: 'e' }, { id: 'Achird', label: 'Samimi', g: 'e' },
    { id: 'Umbriel', label: 'Rahat', g: 'e' }, { id: 'Enceladus', label: 'Fısıltılı', g: 'e' }, { id: 'Algenib', label: 'Pürüzlü, kalın', g: 'e' },
  ];
  const STYLES = [
    { id: 'vakur', label: 'Vakur', p: 'vakur, ağırbaşlı ve saygılı bir sesle, yavaş ve tane tane' },
    { id: 'sakin', label: 'Sakin', p: 'sakin, içten ve anlaşılır bir sesle, acele etmeden' },
    { id: 'duygulu', label: 'Duygulu', p: 'duygulu, derinden hisseden ve etkileyici bir sesle, anlamlı duraklamalar yaparak' },
    { id: 'hikaye', label: 'Hikâye anlatır gibi', p: 'sıcak bir hikâye anlatıcısı gibi, dinleyeni içine çeken bir sesle' },
    { id: 'fisilti', label: 'Fısıltıya yakın', p: 'yumuşak, alçak ve fısıltıya yakın bir sesle' },
  ];
  const FALLBACK = ['gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-preview-tts'];
  let models = null;

  async function call(path, body) {
    const key = getKey(); if (!key) throw new Error('Gemini API anahtarı girilmemiş.');
    const r = await fetch(`${API}/${path}`, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: body ? JSON.stringify(body) : undefined });
    let d = null; try { d = await r.json(); } catch { }
    if (!r.ok) { const e = new Error((d && d.error && d.error.message) || ('Hata ' + r.status)); e.status = r.status; throw e; }
    return d;
  }
  async function modelList() {
    if (models) return models;
    let found = [];
    try {
      const d = await call('models?pageSize=1000');
      found = (d.models || []).filter(m => /tts/i.test(m.name)).map(m => m.name.replace(/^models\//, ''));
      const ver = n => parseFloat((/(\d+(?:\.\d+)?)/.exec(n) || [0, 0])[1]);
      found.sort((x, y) => (/flash/.test(y) - /flash/.test(x)) || ver(y) - ver(x));
    } catch { }
    let saved = ''; try { saved = localStorage.getItem('hp-tts-model') || ''; } catch { }
    return (models = [...new Set([saved, ...found, ...FALLBACK].filter(Boolean))]);
  }

  // Metni okur; { b64, rate } (16 bit PCM, tek kanal) döner
  async function speak({ text, voice = 'Charon', style = 'vakur', speed = 'normal' }) {
    const how = (STYLES.find(s => s.id === style) || STYLES[0]).p + (speed === 'yavas' ? ', normalden daha yavaş' : speed === 'hizli' ? ', biraz daha hızlı' : '');
    const vOld = { prebuiltVoiceConfig: { voiceName: voice } };
    const bodies = [
      { contents: [{ role: 'user', parts: [{ text, speech_metadata: { style: `Türkçe, ${how}` } }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: vOld } } },
      { contents: [{ role: 'user', parts: [{ text }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: vOld } } },
    ];
    let last;
    for (const m of await modelList()) {
      for (const body of bodies) {
        try {
          const d = await call(`models/${m}:generateContent`, body);
          const part = ((d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || []).find(p => p.inlineData && p.inlineData.data);
          if (!part) throw new Error('Model ses döndürmedi.');
          try { localStorage.setItem('hp-tts-model', m); } catch { }
          return { b64: part.inlineData.data, rate: +((/rate=(\d+)/.exec(part.inlineData.mimeType || '') || [])[1] || 24000) };
        } catch (e) { last = e; if (e.status === 401 || e.status === 403 || e.status === 429) throw e; if (e.status === 404) break; }
      }
    }
    throw new Error('Seslendirme yapılamadı: ' + (last ? last.message : 'uygun model bulunamadı.'));
  }

  function pcmToWav(b64, rate) {
    const bin = atob(b64), n = bin.length, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n, true);
    const u8 = new Uint8Array(buf, 44); for (let i = 0; i < n; i++) u8[i] = bin.charCodeAt(i);
    return new Blob([buf], { type: 'audio/wav' });
  }
  async function toBuffer(blob) { const ac = new (window.AudioContext || window.webkitAudioContext)(); try { return await ac.decodeAudioData(await blob.arrayBuffer()); } finally { ac.close(); } }

  function videoType(audio) {
    if (typeof MediaRecorder === 'undefined') return null;
    const list = audio ? ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus'] : ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
    return list.find(t => { try { return MediaRecorder.isTypeSupported(t); } catch { return false; } }) || null;
  }

  // Görsel + ses → video. motion: sabit | yakinlas | belir
  async function makeVideo({ image, audio, motion = 'yakinlas', pad = 1.2, maxSide = 1080, onProgress }) {
    const type = videoType(!!audio); if (!type) throw new Error('Bu tarayıcı video kaydını desteklemiyor.');
    const s = Math.min(1, maxSide / Math.max(image.width, image.height));
    const c = document.createElement('canvas'); c.width = Math.round(image.width * s / 2) * 2; c.height = Math.round(image.height * s / 2) * 2;
    const ctx = c.getContext('2d');
    const dur = (audio ? audio.duration : 6) + pad;
    const draw = t => {
      const p = Math.min(1, t / dur);
      const z = motion === 'yakinlas' ? 1 + 0.06 * p : 1;
      ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.globalAlpha = motion === 'belir' ? Math.min(1, t / 1.2) : 1;
      const w = c.width * z, h = c.height * z; ctx.drawImage(image, (c.width - w) / 2, (c.height - h) / 2, w, h);
    };
    draw(0);
    const vs = c.captureStream(30); let ac = null, stream = vs, src = null;
    if (audio) { ac = new AudioContext(); await ac.resume().catch(() => { }); const dest = ac.createMediaStreamDestination(); src = ac.createBufferSource(); src.buffer = audio; src.connect(dest); stream = new MediaStream([...vs.getVideoTracks(), ...dest.stream.getAudioTracks()]); }
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8_000_000, ...(audio ? { audioBitsPerSecond: 128_000 } : {}) }); const parts = [];
    rec.ondataavailable = e => e.data.size && parts.push(e.data);
    const done = new Promise(r => rec.onstop = r);
    rec.start(250); const t0 = performance.now(); if (src) src.start(ac.currentTime + 0.25);
    await new Promise(res => { const tick = () => { const t = (performance.now() - t0) / 1000; draw(t); onProgress && onProgress(Math.min(1, t / dur)); if (t >= dur + 0.25) return res(); requestAnimationFrame(tick); }; tick(); });
    rec.stop(); await done; vs.getTracks().forEach(t => t.stop()); if (ac) ac.close();
    return new Blob(parts, { type: type.split(';')[0] });
  }

  window.HPVoice = { VOICES, STYLES, speak, pcmToWav, toBuffer, makeVideo, videoType, getKey, setKey };
})();

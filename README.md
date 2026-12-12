# HP Design

Huzur Pınarı sosyal medya hesapları için tarayıcıda çalışan tasarım stüdyosu (PWA).

## 1. aşama (bu sürüm)
- **Boyutlar:** Instagram kare ve dikey, Story/Reels/Shorts, YouTube küçük resim (1280×720), YouTube kanal kapağı (2560×1440), Facebook/X bağlantı görseli. Güvenli alan kılavuzları da var: kanal kapağında her cihazda görünen 1546×423 alan, küçük resimde süre etiketinin yeri.
- **Şablonlar:** Ayet kartı, Hadis kartı, Güzel söz, Hayırlı Cumalar, Kandil tebriği, YouTube küçük resim, Kanal kapağı, Boş tuval
- **Metin:** Başlık, gövde, Arapça (Amiri, Scheherazade, Naskh, Kufi), kaynak. Font, renk, kontur, gölge, vurgu zemini, satır ve harf aralığı ayarlanabilir.
- **Öğeler:** Sekiz köşeli yıldız, kemer (mihrap), çerçeve, süslü ayraç, temel şekiller
- **Arka plan:** Düz renk, hazır ve özel degrade, görsel (karartma ve bulanıklık ile)
- **Marka kiti:** Logo, marka adı, site, kullanıcı adı, konum, renkler, varsayılan font. Yeni tasarımlara otomatik eklenebilir.
- **Kayıt:** Taslak otomatik kaydedilir. Tasarımlar cihazda (IndexedDB) saklanır.
- **Dışa aktarma:** PNG/JPG olarak tam çözünürlükte indirme, telefonda paylaşma
- Geri al / ileri al, ortaya yapışma, katmanlar, kilitleme, açık/koyu tema

## Sonraki aşamalar
2. Supabase hesabı ile senkron (Sefer ve Bir İki Satır ile aynı hesap), daha fazla şablon
3. Gemini ile metin önerisi (başlık, açıklama, hashtag) ve görsel üretme
4. Gemini TTS ile seslendirme + görsel ve altyazıyla MP4 (Reels/Shorts)
5. Telegram'a gönderme

## Yayın
Settings → Pages → Branch: `main` / root. Adres: `https://omerfarukcetin.github.io/hpdesign/`

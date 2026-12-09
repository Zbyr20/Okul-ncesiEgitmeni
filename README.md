# Okul Öncesi Eğitmeni: Harf ve Sayı Arkadaşı 🎨✨

Merhaba! Bu uygulama, 3-6 yaş arası miniklerimizin dünyayı keşfederken en yakın yol arkadaşı olması için sevgiyle tasarlandı. Amacımız, çocukların harfleri ve sayıları sadece ezberleyerek değil, hayal güçlerini kullanarak, eğlenerek ve hareket ederek öğrenmelerini sağlamak.

## 🌟 Bu Uygulama Ne Yapar?

Çocuğunuz ekrandaki renkli bir harfe veya sayıya dokunduğunda, karşısına neşeli ve sabırlı bir **Okul Öncesi Eğitmeni** çıkar. Bu eğitmen:

- **Masalsı Anlatım:** Her karakteri günlük hayattan bir nesneye veya hayvana benzeterek anlatır (Örn: "S" harfi kıvrılan bir yılan, "8" sayısı üst üste binmiş iki simit gibi).
- **Etkileşimli Görevler:** Hikayenin sonunda çocuğunuza "Zıpla!", "Havada parmağınla çiz!" veya "Gözlerini kapat!" gibi fiziksel görevler vererek öğrenmeyi aktif hale getirir.
- **Sesli Arkadaşlık:** Tüm hikayeleri neşeli bir ses tonuyla seslendirerek okuma yazma bilmeyen miniklerimize rehberlik eder.

## 🛡️ Güvenlik ve Gizlilik Bizim İçin Çok Önemli

Çocuklarımızın dijital güvenliği her şeyden önce gelir. Bu yüzden uygulamamızda:

- **Güvenli İçerik:** Şiddet, korku, siyaset veya reklam gibi unsurlar kesinlikle yer almaz. Sadece doğa, hayvanlar ve oyuncaklar gibi çocuk dostu temalar kullanılır.
- **Kişisel Veri Koruması:** Çocuğunuzdan asla isim, yaş veya konum gibi bilgiler istenmez.
- **Ebeveyn Kapısı:** Yasal metinlere veya ayarlara erişim, sadece yetişkinlerin çözebileceği bir güvenlik sorusuyla korunur.

## 🚀 Nasıl Başlanır?

1. Uygulamayı açın ve karşınıza çıkan basit matematik sorusunu (Ebeveyn Kapısı) çözün.
2. Çocuğunuzun keşfetmek istediği bir harfi veya sayıyı seçmesine izin verin.
3. Hikayeyi dinleyin ve sonundaki eğlenceli görevi birlikte yapın!

Miniklerimizin öğrenme yolculuğunda bir nebze olsun ışık tutabiliyorsak ne mutlu bize! İyi eğlenceler! 🎈

## 🛠️ Geliştiriciler İçin

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env  → GEMINI_API_KEY'i yaz
npm run dev               # http://localhost:3000 (API + arayüz tek portta)
npm test                  # birim + API testleri
npm run build && npm start   # üretim modu (dist/ + API)
```

**API anahtarı güvenliği:** `GEMINI_API_KEY` sadece Node.js sunucusunda (`server.ts`) okunur. Tarayıcı Gemini'ye değil, `POST /api/story` uç noktasına istek atar; sunucu yalnızca ekrandaki harf/sayıları kabul eder, dakikada IP başına 20 istekle sınırlar ve içerik filtresini uygular. Derleme sonrası `npm run check:bundle` komutu `dist/` içinde anahtar kalmadığını doğrular. `vite.config.ts` içine `define` ile sır eklemeyin.


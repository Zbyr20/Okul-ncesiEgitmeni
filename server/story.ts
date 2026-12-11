/**
 * Hikâye üretiminin sunucu tarafı mantığı.
 *
 * Neden sunucuda? Eskiden GEMINI_API_KEY, vite.config.ts içindeki `define`
 * ile tarayıcıya giden JS dosyasına gömülüyordu. Uygulama yayınlanınca
 * herkes "Kaynağı görüntüle" ile anahtarı okuyup kendi işleri için
 * kullanabilirdi (fatura sana gelir). Artık anahtar sadece bu süreçte
 * (Node.js) kalır; tarayıcı yalnızca `POST /api/story` çağırır.
 *
 * Bu dosya Express'e ve ağa bağlı değildir: Gemini çağrısı dışarıdan
 * (`generate` parametresi) verilir, böylece `npm test` sahte bir
 * üreticiyle her durumu deneyebilir.
 */
import { containsForbiddenWord } from "../src/services/contentFilter.ts";

/** Ekrandaki karakterlerle aynı liste (src/App.tsx: LETTERS + NUMBERS). */
export const ALLOWED_CHARACTERS: ReadonlySet<string> = new Set([
  ..."ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ",
  ..."0123456789",
]);

export const SAFE_FALLBACK =
  "Harika bir gün! Haydi başka bir harf seçelim ve yeni bir oyun oynayalım.";
export const KEY_MISSING_MESSAGE =
  "Arkadaşın şu an anahtarını bulamıyor veya anahtar geçersiz. Lütfen ebeveyninden Secrets/Sırlar panelini kontrol etmesini iste!";
export const RESTING_MESSAGE =
  "Arkadaşın şu an biraz dinleniyor. Lütfen bir saniye sonra tekrar dene veya ebeveynine haber ver!";
export const INVALID_CHARACTER_MESSAGE = "Lütfen ekrandaki harf veya sayılardan birini seç.";

/**
 * Gelen değeri doğrular. Sadece ekrandaki 39 karakterden biri kabul edilir;
 * böylece uç noktayı bulan biri istediği metni modele gönderemez
 * (prompt injection) ve anahtarı genel amaçlı bir sohbet botu gibi kullanamaz.
 */
export function parseCharacter(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.normalize("NFC").trim();
  return ALLOWED_CHARACTERS.has(normalized) ? normalized : null;
}

export function buildPrompt(character: string): string {
  return `ROL: Türkiye'deki 3-6 yaş arası çocuklar için "Okul Öncesi Eğitmeni".

KURAL 1: Cevaba asla "Merhaba", "Selam" veya giriş cümlesiyle başlama.
KURAL 2: Giriş kelimen sadece seçilen [HARF] ile başlayan bir nesne veya [SAYI] ismi olmalı.
KURAL 3: Konuşma süresini uzun tut (40-60 kelime arası). Hikayeleştirme yap.
KURAL 4: GÜVENLİK VE YASAL UYUM: Şiddet, korku, siyaset, reklam veya kişisel veri isteği yasaktır. Sadece doğa, hayvanlar ve oyuncaklar üzerinden örnek ver.
KURAL 5: ETKİLEŞİM: Cümlenin sonunda çocuğa fiziksel bir görev ver (Örn: "Zıpla", "Havada çiz", "Gözlerini kapat").

Kullanıcı "${character}" karakterine dokundu.`;
}

/** Prompt'u alıp modelin metnini döndüren fonksiyon (gerçeği: Gemini). */
export type Generate = (prompt: string) => Promise<string | undefined>;

export interface StoryResult {
  status: number;
  story: string;
}

export async function createStory(input: unknown, generate: Generate): Promise<StoryResult> {
  const character = parseCharacter(input);
  if (!character) return { status: 400, story: INVALID_CHARACTER_MESSAGE };

  try {
    const text = await generate(buildPrompt(character));
    if (!text) throw new Error("Boş yanıt alındı.");
    // Filtre artık sunucuda: tarayıcıdaki kodu değiştiren biri atlayamaz.
    if (containsForbiddenWord(text)) return { status: 200, story: SAFE_FALLBACK };
    return { status: 200, story: text };
  } catch (error) {
    // Ayrıntı sadece sunucu günlüğüne; tarayıcıya iç hata mesajı gitmez.
    console.error("Gemini API hatası:", error);
    const message = error instanceof Error ? error.message : "";
    if (message.includes("GEMINI_API_KEY") || message.includes("API key not valid")) {
      return { status: 503, story: KEY_MISSING_MESSAGE };
    }
    return { status: 502, story: RESTING_MESSAGE };
  }
}

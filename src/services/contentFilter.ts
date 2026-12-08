/**
 * Yapay zekâ yanıtındaki yasaklı kelimeleri yakalayan basit filtre.
 *
 * Neden ayrı dosya? Saf (DOM'suz, ağsız) bir fonksiyon olduğu için
 * `npm test` ile doğrudan test edilebilir.
 *
 * İki eski hata burada düzeltildi:
 * 1. Alt dize (substring) araması: "ölüm" kelimesi "gölümüzde" ve "bölümü"
 *    içinde de bulunuyordu; zararsız göl/ördek hikâyeleri yedek cümleyle
 *    değiştiriliyordu. Artık sadece KELİME BAŞINDA eşleşme aranıyor
 *    ("ölümsüz" yine yakalanır, "gölümüz" yakalanmaz).
 * 2. Türkçe büyük harf: "SİYASET".toLowerCase() → "si̇yaset" (i + birleşik
 *    nokta) olduğu için büyük harfle yazılmış yasaklı kelimeler filtreden
 *    kaçıyordu. Artık toLocaleLowerCase("tr-TR") kullanılıyor.
 */
export const FORBIDDEN_WORDS = ["siyaset", "korku", "ölüm", "şiddet", "kötü"] as const;

/** Türkçe kurallarıyla küçük harfe çevirip harf/rakam dizilerine böler. */
export function turkishWords(text: string): string[] {
  const lowered = text.normalize("NFC").toLocaleLowerCase("tr-TR");
  return lowered.match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
}

/** Metinde yasaklı bir kelimeyle BAŞLAYAN bir kelime varsa true döner. */
export function containsForbiddenWord(
  text: string,
  forbidden: readonly string[] = FORBIDDEN_WORDS,
): boolean {
  const words = turkishWords(text);
  const stems = forbidden.map((w) => w.normalize("NFC").toLocaleLowerCase("tr-TR"));
  return words.some((word) => stems.some((stem) => word.startsWith(stem)));
}

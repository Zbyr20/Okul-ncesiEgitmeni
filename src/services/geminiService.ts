/**
 * Tarayıcı tarafı: hikâyeyi kendi sunucumuzdan ister.
 *
 * Gemini'ye doğrudan bağlanmıyoruz, çünkü bunun için API anahtarının
 * tarayıcıya gönderilmesi gerekirdi. Anahtar, Gemini çağrısı ve içerik
 * filtresi artık server/story.ts içinde.
 */
const RESTING_MESSAGE =
  "Arkadaşın şu an biraz dinleniyor. Lütfen bir saniye sonra tekrar dene veya ebeveynine haber ver!";

export async function getCharacterStory(character: string): Promise<string> {
  try {
    const response = await fetch("/api/story", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ character }),
    });
    const data: unknown = await response.json().catch(() => null);
    const story = (data as { story?: unknown } | null)?.story;
    return typeof story === "string" && story ? story : RESTING_MESSAGE;
  } catch (error) {
    console.error("Hikâye isteği başarısız:", error);
    return RESTING_MESSAGE;
  }
}

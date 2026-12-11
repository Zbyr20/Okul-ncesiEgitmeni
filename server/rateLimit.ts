/**
 * Basit, bellek içi istek sınırlayıcı (IP başına sabit pencere).
 *
 * API anahtarı artık gizli olsa da `/api/story` herkese açık; biri döngüyle
 * binlerce istek atarsa Gemini kotası/faturası yine biter. Tek süreçli küçük
 * bir uygulama için bu yeterli; birden çok sunucu olursa Redis gibi ortak bir
 * depo gerekir.
 */
export interface RateLimiter {
  /** İstek kabul edilirse true, sınır aşıldıysa false. */
  take(key: string, now?: number): boolean;
}

export function createRateLimiter(limit: number, windowMs: number): RateLimiter {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return {
    take(key, now = Date.now()) {
      const entry = hits.get(key);
      if (!entry || now >= entry.resetAt) {
        // Süresi dolanları ara sıra temizle ki harita sonsuza dek büyümesin.
        if (hits.size > 10_000) {
          for (const [k, v] of hits) if (now >= v.resetAt) hits.delete(k);
        }
        hits.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }
      if (entry.count >= limit) return false;
      entry.count += 1;
      return true;
    },
  };
}

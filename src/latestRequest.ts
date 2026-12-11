/**
 * "Sadece en son isteğin cevabını kullan" yardımcısı.
 *
 * Sorun: Çocuk "A"ya dokunup cevap gelmeden geri dönerse ve "B"ye dokunursa,
 * geç gelen "A" hikâyesi "B" ekranına yazılıyor ve sesli okunuyordu.
 * Çözüm: Her istek bir numara alır; geri dönmek veya yeni istek başlatmak
 * numarayı artırır. Cevap geldiğinde numarası hâlâ güncel değilse atılır.
 */
export function createLatestRequest() {
  let current = 0;
  return {
    /** Yeni istek başlatır ve onun numarasını döner. */
    begin(): number {
      current += 1;
      return current;
    },
    /** Bekleyen tüm istekleri geçersiz kılar (ör. "Geri Dön"). */
    cancel(): void {
      current += 1;
    },
    /** Bu numaralı istek hâlâ en son istek mi? */
    isLatest(id: number): boolean {
      return id === current;
    },
  };
}

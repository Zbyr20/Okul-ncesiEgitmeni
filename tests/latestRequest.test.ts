import { test } from "node:test";
import assert from "node:assert/strict";
import { createLatestRequest } from "../src/latestRequest.ts";

test("tek istek güncel sayılıyor", () => {
  const r = createLatestRequest();
  const a = r.begin();
  assert.equal(r.isLatest(a), true);
});

test("yeni istek eskisini geçersiz kılıyor (A'ya dokun, sonra B'ye)", () => {
  const r = createLatestRequest();
  const a = r.begin();
  const b = r.begin();
  assert.equal(r.isLatest(a), false);
  assert.equal(r.isLatest(b), true);
});

test("cancel bekleyen isteği geçersiz kılıyor (Geri Dön)", () => {
  const r = createLatestRequest();
  const a = r.begin();
  r.cancel();
  assert.equal(r.isLatest(a), false);
});

test("geç gelen cevap ekrana yazılmıyor (asenkron senaryo)", async () => {
  const r = createLatestRequest();
  const shown: string[] = [];
  const fakeFetch = (text: string, ms: number) =>
    new Promise<string>((res) => setTimeout(() => res(text), ms));

  async function tap(char: string, ms: number) {
    const id = r.begin();
    const story = await fakeFetch(`${char} hikâyesi`, ms);
    if (!r.isLatest(id)) return;
    shown.push(story);
  }

  const slowA = tap("A", 30); // yavaş cevap
  r.cancel(); // çocuk geri döndü
  const fastB = tap("B", 5);
  await Promise.all([slowA, fastB]);
  assert.deepEqual(shown, ["B hikâyesi"]);
});

test("iki ayrı örnek birbirini etkilemiyor", () => {
  const r1 = createLatestRequest();
  const r2 = createLatestRequest();
  const a = r1.begin();
  r2.begin();
  r2.cancel();
  assert.equal(r1.isLatest(a), true);
});

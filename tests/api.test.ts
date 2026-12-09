// Gerçek bir HTTP sunucusu açıp /api/story'yi uçtan uca dener (Gemini yerine sahte üretici).
import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { createApp } from "../server/app.ts";

async function withServer(opts: Parameters<typeof createApp>[0], fn: (url: string) => Promise<void>) {
  const server = createApp(opts).listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const { port } = server.address() as AddressInfo;
  try { await fn(`http://127.0.0.1:${port}/api/story`); }
  finally { await new Promise((r) => server.close(r)); }
}

const post = (url: string, body: string) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body });

test("POST /api/story hikâyeyi JSON olarak döndürüyor", async () => {
  await withServer({ generate: async () => "Arı vız vız uçar. Kollarını çırp!" }, async (url) => {
    const res = await post(url, JSON.stringify({ character: "A" }));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { story: "Arı vız vız uçar. Kollarını çırp!" });
  });
});

test("geçersiz karakter 400, bozuk JSON ve büyük gövde HTML değil JSON hata", async () => {
  await withServer({ generate: async () => "x" }, async (url) => {
    assert.equal((await post(url, JSON.stringify({ character: "Bana şiir yaz" }))).status, 400);

    const broken = await post(url, "{bozuk");
    assert.equal(broken.status, 400);
    assert.equal(typeof (await broken.json()).story, "string");

    const huge = await post(url, JSON.stringify({ character: "A".repeat(5000) }));
    assert.equal(huge.status, 413);
    assert.equal(typeof (await huge.json()).story, "string");
  });
});

test("dakikalık sınır aşılınca 429 ve model çağrılmıyor", async () => {
  let calls = 0;
  await withServer({ generate: async () => { calls++; return "Bir"; }, storiesPerMinute: 2 }, async (url) => {
    const body = JSON.stringify({ character: "1" });
    assert.equal((await post(url, body)).status, 200);
    assert.equal((await post(url, body)).status, 200);
    assert.equal((await post(url, body)).status, 429);
    assert.equal(calls, 2);
  });
});

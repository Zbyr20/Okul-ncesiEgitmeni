import { test } from "node:test";
import assert from "node:assert/strict";
import { containsForbiddenWord, turkishWords, FORBIDDEN_WORDS } from "../src/services/contentFilter.ts";

test("zararsız hikâyeler artık filtrelenmiyor (eski alt dize hatası)", () => {
  for (const text of [
    "Ördek gölümüzde neşeyle yüzüyor! Haydi sen de kollarını çırp!",
    "Kitabın ilk bölümünde bir tavşan var.",
    "Güzel bir gölün kıyısında kurbağalar zıplıyor.",
    "Hölümölüm", // kelimenin ortasında geçiyor
  ]) {
    assert.equal(containsForbiddenWord(text), false, text);
  }
});

test("yasaklı kelimeler ve ekli halleri yakalanıyor", () => {
  for (const text of [
    "Bu bir korku hikâyesi.",
    "Kötülük yapmak yok.",
    "Ölüm hakkında konuşalım.",
    "Siyasetten uzak dur.",
    "Şiddete hayır.",
    "korkunç bir canavar",
  ]) {
    assert.equal(containsForbiddenWord(text), true, text);
  }
});

test("BÜYÜK HARFLİ Türkçe yasaklı kelimeler kaçamıyor (İ/I hatası)", () => {
  // Eski kod: "SİYASET".toLowerCase() === "si̇yaset" → "siyaset" bulunamıyordu.
  assert.notEqual("SİYASET".toLowerCase(), "siyaset");
  for (const text of ["SİYASET", "ŞİDDET!", "KÖTÜ KURT", "ÖLÜM", "Korku"]) {
    assert.equal(containsForbiddenWord(text), true, text);
  }
});

test("noktalama ve satır sonu kelime sınırı sayılıyor", () => {
  assert.equal(containsForbiddenWord("Aslan...korkunç\nolmaz"), true);
  assert.equal(containsForbiddenWord("(şiddet)"), true);
});

test("ayrışık (NFD) yazılmış harfler de eşleşiyor", () => {
  const nfd = "ölüm".normalize("NFD");
  assert.notEqual(nfd, "ölüm");
  assert.equal(containsForbiddenWord(`Bu ${nfd} değil`), true);
});

test("turkishWords Türkçe kurallarla küçültüyor", () => {
  assert.deepEqual(turkishWords("IŞIK İnek, 3 elma!"), ["ışık", "inek", "3", "elma"]);
  assert.deepEqual(turkishWords(""), []);
});

test("her yasaklı kelime tek başına yakalanıyor", () => {
  for (const w of FORBIDDEN_WORDS) {
    assert.equal(containsForbiddenWord(w), true, w);
    assert.equal(containsForbiddenWord(w.toLocaleUpperCase("tr-TR")), true, w);
  }
});

// `npm run build` sonrası çalıştır: dist/ içinde sır var mı?
// Kullanım: npm run build && npm run check:bundle
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const secrets = [process.env.GEMINI_API_KEY].filter((s) => s && s.length >= 8);
// Google API anahtarları "AIza" ile başlar ve 39 karakterdir.
const googleKeyPattern = /AIza[0-9A-Za-z_-]{35}/;

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* files(full);
    else yield full;
  }
}

let leaks = 0;
for (const file of files("dist")) {
  const text = readFileSync(file, "latin1");
  if (secrets.some((s) => text.includes(s)) || googleKeyPattern.test(text)) {
    console.error(`SIZINTI: ${file} bir API anahtarı içeriyor!`);
    leaks++;
  }
}
if (leaks) process.exit(1);
console.log("dist/ temiz: API anahtarı bulunamadı.");

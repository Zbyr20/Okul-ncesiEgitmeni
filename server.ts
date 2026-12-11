/**
 * Uygulamanın giriş noktası: hem API'yi hem de arayüzü tek portta sunar.
 *
 *   npm run dev    → Vite ara katman (middleware) modunda, anında yenileme açık
 *   npm run build  → arayüzü dist/ içine derler
 *   npm start      → dist/ klasörünü + API'yi sunar
 *
 * GEMINI_API_KEY sadece bu süreçte okunur; tarayıcıya hiç gönderilmez.
 */
import path from "node:path";
import dotenv from "dotenv";
import express from "express";
import { GoogleGenAI } from "@google/genai";
import { createApp } from "./server/app.ts";

dotenv.config({ path: [".env.local", ".env"], quiet: true });

const isProduction = process.argv.includes("--prod");
const port = Number(process.env.PORT) || 3000;

let genAI: GoogleGenAI | null = null;
function getGenAI() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY is missing or not configured.");
    genAI = new GoogleGenAI({ apiKey });
  }
  return genAI;
}

const app = createApp({
  generate: async (prompt) => {
    const response = await getGenAI().models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { temperature: 0.8, maxOutputTokens: 500 },
    });
    return response.text;
  },
});

if (isProduction) {
  const dist = path.resolve("dist");
  app.use(express.static(dist));
  app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));
} else {
  const { createServer } = await import("vite");
  const vite = await createServer({ server: { middlewareMode: true }, appType: "spa" });
  app.use(vite.middlewares);
}

app.listen(port, "0.0.0.0", () => {
  console.log(`Okul Öncesi Eğitmeni: http://localhost:${port} (${isProduction ? "üretim" : "geliştirme"})`);
  if (!process.env.GEMINI_API_KEY) {
    console.warn("Uyarı: GEMINI_API_KEY tanımlı değil. .env.example dosyasını .env olarak kopyalayıp anahtarı yaz.");
  }
});

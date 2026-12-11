import express from "express";
import { createStory, RESTING_MESSAGE, type Generate } from "./story.ts";
import { createRateLimiter } from "./rateLimit.ts";

export interface AppOptions {
  generate: Generate;
  /** Dakikada IP başına en fazla kaç hikâye (varsayılan 20). */
  storiesPerMinute?: number;
}

/** API uç noktalarını içeren Express uygulaması (Vite/statik dosyalar server.ts'de). */
export function createApp({ generate, storiesPerMinute = 20 }: AppOptions) {
  const app = express();
  const limiter = createRateLimiter(storiesPerMinute, 60_000);

  // Gövde tek bir karakter taşıyor; 1 KB fazlasıyla yeter.
  app.use("/api", express.json({ limit: "1kb" }));

  app.post("/api/story", async (req, res) => {
    if (!limiter.take(req.ip ?? "unknown")) {
      res.status(429).json({ story: RESTING_MESSAGE });
      return;
    }
    const { status, story } = await createStory(req.body?.character, generate);
    res.status(status).json({ story });
  });

  // Bozuk JSON veya çok büyük gövde: Express'in HTML hata sayfası yerine kısa JSON.
  app.use("/api", (err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) return next(err);
    const status = typeof (err as { status?: unknown })?.status === "number" ? (err as { status: number }).status : 500;
    res.status(status >= 400 && status < 600 ? status : 500).json({ story: RESTING_MESSAGE });
  });

  return app;
}

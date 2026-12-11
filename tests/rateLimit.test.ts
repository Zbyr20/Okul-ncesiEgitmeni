import { test } from "node:test";
import assert from "node:assert/strict";
import { createRateLimiter } from "../server/rateLimit.ts";

test("pencere içinde sınır aşılınca reddediyor, pencere bitince açıyor", () => {
  const limiter = createRateLimiter(3, 60_000);
  assert.equal(limiter.take("ip1", 0), true);
  assert.equal(limiter.take("ip1", 10), true);
  assert.equal(limiter.take("ip1", 20), true);
  assert.equal(limiter.take("ip1", 30), false);
  assert.equal(limiter.take("ip1", 59_999), false);
  assert.equal(limiter.take("ip1", 60_000), true);
});

test("her IP'nin sayacı ayrı", () => {
  const limiter = createRateLimiter(1, 1000);
  assert.equal(limiter.take("a", 0), true);
  assert.equal(limiter.take("a", 1), false);
  assert.equal(limiter.take("b", 1), true);
});

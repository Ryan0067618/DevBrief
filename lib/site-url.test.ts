import assert from "node:assert/strict";
import test from "node:test";
import { getSiteUrl } from "./site-url";

test("getSiteUrl uses the explicit public URL", () => {
  assert.equal(
    getSiteUrl({
      NEXT_PUBLIC_APP_URL: "https://devbrief.example",
      NODE_ENV: "production",
    }).href,
    "https://devbrief.example/"
  );
});

test("getSiteUrl derives an HTTPS URL on Vercel", () => {
  assert.equal(
    getSiteUrl({
      NODE_ENV: "production",
      VERCEL_PROJECT_PRODUCTION_URL: "devbrief.vercel.app",
    }).href,
    "https://devbrief.vercel.app/"
  );
});

test("getSiteUrl uses localhost only during development", () => {
  assert.equal(
    getSiteUrl({ NODE_ENV: "development" }).href,
    "http://localhost:3000/"
  );
});

test("getSiteUrl rejects a production build without a public URL", () => {
  assert.throws(() => getSiteUrl({ NODE_ENV: "production" }), {
    message: /production application URL is required/u,
  });
});

test("getSiteUrl rejects non-HTTP protocols", () => {
  assert.throws(() =>
    getSiteUrl({
      NEXT_PUBLIC_APP_URL: "file:///tmp/devbrief",
      NODE_ENV: "production",
    })
  );
});

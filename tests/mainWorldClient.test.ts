import assert from "node:assert/strict";
import test from "node:test";

import { loadNeptunTreeInPage } from "../src/neptun/mainWorldClient";

test("a Neptun API hiba megnevezi a végpontot és a szerver altípusát", async () => {
  const originalWindow = globalThis.window;
  const originalFetch = globalThis.fetch;

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { sessionStorage: { getItem: () => "test-token" } },
  });
  globalThis.fetch = async () => new Response(
    JSON.stringify({ message: "Az azonosító lejárt.", errorSubType: "IdExpiredError" }),
    { status: 410, headers: { "Content-Type": "application/json" } },
  );

  try {
    const result = await loadNeptunTreeInPage();
    assert.equal(result.ok, false);
    if (result.ok) return;
    assert.match(result.message, /GetVirtualSpaceSearchParameters/);
    assert.match(result.message, /IdExpiredError/);
  } finally {
    Object.defineProperty(globalThis, "window", { configurable: true, value: originalWindow });
    globalThis.fetch = originalFetch;
  }
});

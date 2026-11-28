import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("a bővítmény kizárólag a tényleges neptun.gde.hu hallgatói felületet célozza", async () => {
  const config = await import("../src/neptun/config").catch(() => undefined);
  assert.ok(config, "hiányzik a közös Neptun-domain konfiguráció");

  assert.equal(config.isSupportedNeptunUrl("https://neptun.gde.hu/hallgato/communal-spaces"), true);
  assert.equal(config.isSupportedNeptunUrl("https://neptun.gdf.hu/hallgato/communal-spaces"), false);
  assert.equal(
    config.NEPTUN_DOWNLOAD_URL,
    "https://neptun.gde.hu/hallgato/api/DocumentContainer/DownloadDocumentationOrZip",
  );

  const manifest = JSON.parse(await readFile(new URL("../public/manifest.json", import.meta.url), "utf8"));
  assert.deepEqual(manifest.host_permissions, ["https://neptun.gde.hu/*"]);
  assert.deepEqual(manifest.content_scripts[0].matches, ["https://neptun.gde.hu/hallgato/*"]);
});

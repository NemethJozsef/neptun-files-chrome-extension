import assert from "node:assert/strict";
import test from "node:test";

async function loadVisibilityModule() {
  const module = await import("../src/contentVisibility").catch(() => undefined);
  assert.ok(module, "hiányzik a Fájlkezelő gomb láthatósági szabálya");
  return module;
}

test("a bejelentkezési oldalon aktívnak látszó munkamenettel sem jelenik meg a Fájlkezelő gomb", async () => {
  const { shouldShowLauncher } = await loadVisibilityModule();

  assert.equal(
    shouldShowLauncher("https://neptun.gde.hu/hallgato/login", "teszt-token"),
    false,
  );
});

test("bejelentkezett hallgatói oldalon jelenik meg, munkamenet nélkül nem", async () => {
  const { shouldShowLauncher } = await loadVisibilityModule();

  assert.equal(
    shouldShowLauncher("https://neptun.gde.hu/hallgato/dashboard", "teszt-token"),
    true,
  );
  assert.equal(
    shouldShowLauncher("https://neptun.gde.hu/hallgato/dashboard", null),
    false,
  );
});

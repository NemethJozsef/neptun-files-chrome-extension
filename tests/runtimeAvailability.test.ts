import assert from "node:assert/strict";
import test from "node:test";

import { hasRuntimeMessaging } from "../src/dashboard/useCourseTree";

test("a helyi előnézet nem próbál feliratkozni hiányzó Chrome runtime-ra", () => {
  assert.equal(hasRuntimeMessaging(undefined), false);
  assert.equal(hasRuntimeMessaging({} as typeof chrome.runtime), false);
  assert.equal(hasRuntimeMessaging({ onMessage: {} } as typeof chrome.runtime), true);
});

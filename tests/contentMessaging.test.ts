import assert from "node:assert/strict";
import test from "node:test";

import { sendRuntimeMessageSafely } from "../src/contentMessaging";

test("az érvénytelen bővítménykörnyezetet kezeli ahelyett, hogy nyers hibát dobna", async () => {
  let unavailableWasShown = false;

  const sent = await sendRuntimeMessageSafely(
    () => { throw new Error("Extension context invalidated."); },
    () => { unavailableWasShown = true; },
  );

  assert.equal(sent, false);
  assert.equal(unavailableWasShown, true);
});

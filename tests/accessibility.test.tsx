import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import type { GroupedSubject, GroupedTerm } from "../src/shared/types";
import { Header } from "../src/dashboard/components/Header";
import { TreePane } from "../src/dashboard/components/TreePane";

const subject: GroupedSubject = { key: "term::subject", name: "Matematika", code: "B-MATEMA", courses: [] };
const terms: GroupedTerm[] = [{ name: "2026/27/1", subjects: [subject] }];

test("a kiválasztott tantárgy akadálymentes állapotjelzést kap", () => {
  const html = renderToStaticMarkup(
    <TreePane terms={terms} selectedSubjectKey={subject.key} query="" onSelectSubject={() => undefined} />,
  );

  assert.match(html, /aria-current="page"/);
});

test("a Frissítés gomb látható szöveg nélkül is megőrzi az akadálymentes nevét", () => {
  const ready = renderToStaticMarkup(<Header query="" loading={false} onQueryChange={() => undefined} onRefresh={() => undefined} />);
  const loading = renderToStaticMarkup(<Header query="" loading onQueryChange={() => undefined} onRefresh={() => undefined} />);

  assert.match(ready, /aria-label="Frissítés"/);
  assert.match(loading, /aria-label="Dokumentumok betöltése"/);
});

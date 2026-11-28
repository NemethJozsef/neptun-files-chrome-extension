import assert from "node:assert/strict";
import test from "node:test";

import type { GroupedSubject, GroupedTerm, NeptunCourse } from "../src/shared/types";
import { findFirstSubject, findSubject, reconcileSubjectKey, subjectMatchesQuery } from "../src/dashboard/tree";

function course(): NeptunCourse {
  return {
    virtualSpaceId: "course-1",
    fullName: "Ipar 4.0 technológiák (B-IPAR4T, IPAR40-T-EA80, 2026/27/1)",
    subjectName: "Ipar 4.0 technológiák",
    subjectCode: "B-IPAR4T",
    courseCode: "IPAR40-T-EA80",
    term: "2026/27/1",
    folders: [{
      id: "folder-1",
      name: "Előadásanyagok",
      sizeKb: 20,
      lastModified: "2026-11-01",
      description: "prezentációk",
      files: [{
        id: "file-1",
        name: "Digitalis_iker_alapok.pdf",
        sizeKb: 20,
        uploadDate: "2026-09-20",
        downloadCounter: 0,
        description: "kiberfizikai jegyzet",
      }],
    }],
  };
}

const first: GroupedSubject = { key: "term::first", name: "Első", code: "FIRST", courses: [] };
const second: GroupedSubject = { key: "term::second", name: "Ipar 4.0 technológiák", code: "B-IPAR4T", courses: [course()] };
const terms: GroupedTerm[] = [
  { name: "2026/27/1", subjects: [first, second] },
  { name: "Egyéb közösségi terek", subjects: [{ key: "other", name: "Egyéb", code: "Egyéb", courses: [] }] },
];

test("az első tantárgy és a kulcs szerinti tantárgy megtalálható", () => {
  assert.equal(findFirstSubject(terms)?.key, "term::first");
  assert.equal(findSubject(terms, "term::second"), second);
  assert.equal(findSubject(terms, "nincs"), undefined);
  assert.equal(findFirstSubject([]), undefined);
});

test("frissítés után megmarad a létező kiválasztás, az eltűnt tantárgy helyett pedig az első aktuális választódik", () => {
  assert.equal(reconcileSubjectKey(terms, "term::second"), "term::second");
  assert.equal(reconcileSubjectKey(terms, "már-nem-létezik"), "term::first");
  assert.equal(reconcileSubjectKey([], "term::second"), undefined);
});

test("a tantárgy látható a saját, kurzus-, mappa- és fájladataira keresve", () => {
  assert.equal(subjectMatchesQuery("2026/27/1", second, "2026/27"), true);
  assert.equal(subjectMatchesQuery("2026/27/1", second, "IPAR40-T-EA80"), true);
  assert.equal(subjectMatchesQuery("2026/27/1", second, "Előadásanyagok"), true);
  assert.equal(subjectMatchesQuery("2026/27/1", second, "Digitalis_iker"), true);
  assert.equal(subjectMatchesQuery("2026/27/1", second, "kiberfizikai"), true);
  assert.equal(subjectMatchesQuery("2026/27/1", second, "teljesen más"), false);
});

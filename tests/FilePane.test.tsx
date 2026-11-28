import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import type { GroupedSubject, NeptunCourse, NeptunFile, NeptunFolder } from "../src/shared/types";
import { FilePane } from "../src/dashboard/components/FilePane";

function file(id: string, name: string, uploadDate: string): NeptunFile {
  return { id, name, uploadDate, sizeKb: 1024, downloadCounter: 0, description: "" };
}

function folder(id: string, name: string, files: NeptunFile[]): NeptunFolder {
  return { id, name, files, sizeKb: 1024, lastModified: "2026-11-01", description: "" };
}

function course(id: string, code: string, folders: NeptunFolder[]): NeptunCourse {
  return {
    virtualSpaceId: id,
    fullName: code,
    subjectName: "Ipar 4.0 technológiák",
    subjectCode: "B-IPAR4T",
    courseCode: code,
    term: "2026/27/1",
    folders,
  };
}

const subject: GroupedSubject = {
  key: "term::B-IPAR4T",
  name: "Ipar 4.0 technológiák",
  code: "B-IPAR4T",
  courses: [
    course("ea", "IPAR40-T-EA80", [folder("lectures", "Előadásanyagok", [file("old", "Régi.pdf", "2026-09-15T10:22:00")])]),
    course("la", "IPAR40-T-LA80", [folder("practice", "Gyakorlati anyagok", [file("new", "Új.pdf", "2026-09-23T13:47:00")])]),
  ],
};

function render(selectedSubject = subject): string {
  return renderToStaticMarkup(
    <FilePane
      subject={selectedSubject}
      path={["2026/27/1", selectedSubject.name]}
      query=""
      busyFileId={null}
      onDownload={() => undefined}
    />,
  );
}

test("a tantárgyi nézet összesített táblát, kurzus- és mappaoszlopot, valamint dinamikus kurzusszűrőket jelenít meg", () => {
  const html = render();

  assert.match(html, /Ipar 4\.0 technológiák/);
  assert.match(html, /aria-label="Kurzus szűrése"/);
  assert.match(html, /Összes \(2\)/);
  assert.match(html, /IPAR40-T-EA80 \(1\)/);
  assert.match(html, /IPAR40-T-LA80 \(1\)/);
  assert.match(html, />Kurzus</);
  assert.match(html, />Mappa</);
  assert.ok(html.indexOf("Új.pdf") < html.indexOf("Régi.pdf"), "a legújabb fájlnak kell felül lennie");
});

test("egyetlen kurzusnál nem jelenik meg redundáns kurzusszűrő", () => {
  const html = render({ ...subject, courses: [subject.courses[0]] });

  assert.doesNotMatch(html, /aria-label="Kurzus szűrése"/);
});

test("az alapértelmezett rendezés hozzáférhetően dátum szerint csökkenő", () => {
  const html = render();

  assert.match(html, /aria-label="Fájlok rendezése"/);
  assert.match(html, /Feltöltés dátuma ↓/);
  assert.match(html, /aria-sort="descending"/);
});

test("az üres tantárgy érthető üres állapotot mutat", () => {
  const html = render({ ...subject, courses: [] });

  assert.match(html, /A tantárgyhoz jelenleg nincs fájl/);
});

test("sikertelen adatforrásnál nem állítja, hogy biztosan nincs feltöltött dokumentum", () => {
  const failedCourse = { ...subject.courses[0], folders: [], error: "HTTP_503" };
  const html = render({ ...subject, courses: [failedCourse] });

  assert.match(html, /A fájlok száma nem állapítható meg/);
  assert.doesNotMatch(html, /még nem töltöttek fel dokumentumot/);
});

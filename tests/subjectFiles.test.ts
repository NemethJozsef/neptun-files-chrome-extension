import assert from "node:assert/strict";
import test from "node:test";

import type { GroupedSubject, NeptunCourse, NeptunFile, NeptunFolder } from "../src/shared/types";
import { filesForSubject, filterSubjectFiles, sortSubjectFiles } from "../src/dashboard/subjectFiles";

function file(id: string, name: string, uploadDate: string, description = ""): NeptunFile {
  return { id, name, uploadDate, description, sizeKb: 10, downloadCounter: 0 };
}

function folder(id: string, name: string, files: NeptunFile[], description = ""): NeptunFolder {
  return { id, name, files, description, sizeKb: 10, lastModified: "2026-11-01" };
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
  key: "2026/27/1::B-IPAR4T",
  name: "Ipar 4.0 technológiák",
  code: "B-IPAR4T",
  courses: [
    course("ea", "IPAR40-T-EA80", [folder("lectures", "Előadásanyagok", [
      file("same-ea", "azonos.pdf", "2026-09-15T10:22:00", "robotika"),
      file("new", "Zéta.pdf", "2026-09-23T13:47:00"),
      file("invalid-b", "Béta.pdf", "nem-dátum"),
    ])]),
    course("la", "IPAR40-T-LA80", [folder("practice", "Gyakorlati anyagok", [
      file("same-la", "azonos.pdf", "2026-09-16T14:07:00"),
      file("middle", "Áramkör.pdf", "2026-09-20T11:26:00"),
      file("invalid-a", "Alfa.pdf", "szintén-hibás"),
    ], "mérési segédlet")]),
  ],
};

test("a tantárgy fájljai megőrzik a kurzus- és mappakörnyezetet, valamint az azonos neveket", () => {
  const entries = filesForSubject(subject);

  assert.equal(entries.length, 6);
  assert.deepEqual(entries.filter((entry) => entry.file.name === "azonos.pdf").map((entry) => entry.file.id), ["same-ea", "same-la"]);
  assert.deepEqual(
    entries.find((entry) => entry.file.id === "middle") && {
      course: entries.find((entry) => entry.file.id === "middle")?.course.courseCode,
      folder: entries.find((entry) => entry.file.id === "middle")?.folder.name,
    },
    { course: "IPAR40-T-LA80", folder: "Gyakorlati anyagok" },
  );
});

test("a kurzusszűrő és a keresés metszetét adja, a környezeti mezőkben is keresve", () => {
  const entries = filesForSubject(subject);

  assert.deepEqual(filterSubjectFiles(entries, "ea", "robotika").map((entry) => entry.file.id), ["same-ea"]);
  assert.deepEqual(filterSubjectFiles(entries, "la", "mérési").map((entry) => entry.file.id), ["same-la", "middle", "invalid-a"]);
  assert.deepEqual(filterSubjectFiles(entries, null, "IPAR40-T-EA80").map((entry) => entry.course.virtualSpaceId), ["ea", "ea", "ea"]);
  assert.deepEqual(filterSubjectFiles(entries, "la", "2026/27/1").map((entry) => entry.course.virtualSpaceId), ["la", "la", "la"]);
});

test("a név szerinti rendezés magyar A–Z és Z–A sorrendet ad", () => {
  const entries = filesForSubject(subject);

  assert.deepEqual(sortSubjectFiles(entries, "name-asc").map((entry) => entry.file.name), ["Alfa.pdf", "Áramkör.pdf", "azonos.pdf", "azonos.pdf", "Béta.pdf", "Zéta.pdf"]);
  assert.deepEqual(sortSubjectFiles(entries, "name-desc").map((entry) => entry.file.name), ["Zéta.pdf", "Béta.pdf", "azonos.pdf", "azonos.pdf", "Áramkör.pdf", "Alfa.pdf"]);
});

test("a dátumrendezés mindkét irányban működik, a hibás dátumok pedig név szerint a végén maradnak", () => {
  const entries = filesForSubject(subject);

  assert.deepEqual(sortSubjectFiles(entries, "uploaded-desc").map((entry) => entry.file.id), ["new", "middle", "same-la", "same-ea", "invalid-a", "invalid-b"]);
  assert.deepEqual(sortSubjectFiles(entries, "uploaded-asc").map((entry) => entry.file.id), ["same-ea", "same-la", "middle", "new", "invalid-a", "invalid-b"]);
});

test("az üres tantárgy fájllistája üres", () => {
  assert.deepEqual(filesForSubject({ ...subject, courses: [] }), []);
});

import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { act, create, type ReactTestInstance, type ReactTestRenderer } from "react-test-renderer";

import type { GroupedSubject, NeptunCourse, NeptunFile, NeptunFolder } from "../src/shared/types";
import { FilePane } from "../src/dashboard/components/FilePane";

function file(id: string, date: string): NeptunFile {
  return { id, name: "azonos.pdf", uploadDate: date, sizeKb: 10, downloadCounter: 0, description: "" };
}

function course(id: string, code: string, files: NeptunFile[]): NeptunCourse {
  const folder: NeptunFolder = { id: `${id}-folder`, name: "Anyagok", files, sizeKb: 10, lastModified: "", description: "" };
  return { virtualSpaceId: id, fullName: code, subjectName: "Teszt", subjectCode: "TESZT", courseCode: code, term: "2026/27/1", folders: [folder] };
}

const subject: GroupedSubject = {
  key: "term::subject",
  name: "Teszt",
  code: "TESZT",
  courses: [
    course("ea", "TESZT-EA", [file("ea-file", "2026-09-01")]),
    course("la", "TESZT-LA", [file("la-file", "2026-09-02")]),
  ],
};

function textOf(renderer: ReactTestRenderer): string {
  return JSON.stringify(renderer.toJSON());
}

function instanceText(instance: ReactTestInstance): string {
  return instance.children.map((child) => typeof child === "string" ? child : instanceText(child)).join("");
}

test("a kurzusgomb, a keresés, a rendezés és a tantárgyfrissítés együtt is helyes állapotot ad", () => {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(<FilePane subject={subject} path={["2026/27/1", "Teszt"]} query="azonos" busyFileId={null} onDownload={() => undefined} />);
  });

  const group = renderer.root.findByProps({ "aria-label": "Kurzus szűrése" });
  const laButton = group.findAllByType("button").find((button) => String(button.props.children).includes("TESZT-LA"));
  assert.ok(laButton);
  act(() => laButton.props.onClick());
  const tableBody = instanceText(renderer.root.findByType("tbody"));
  assert.match(tableBody, /TESZT-LA/);
  assert.doesNotMatch(tableBody, /TESZT-EA/);

  const select = renderer.root.findByProps({ "aria-label": "Fájlok rendezése" });
  act(() => select.props.onChange({ target: { value: "name-asc" } }));
  const nameHeader = renderer.root.findAllByType("th")[0];
  assert.equal(nameHeader.props["aria-sort"], "ascending");
  assert.equal(nameHeader.findByType("svg").props.className, "lucide lucide-arrow-up");

  const replacement: GroupedSubject = {
    ...subject,
    key: "term::replacement",
    name: "Másik tárgy",
    courses: [course("new-a", "NEW-A", [file("new-a-file", "2026-10-01")]), course("new-b", "NEW-B", [file("new-b-file", "2026-10-02")])],
  };
  act(() => renderer.update(<FilePane subject={replacement} path={["2026/27/1", "Másik tárgy"]} query="azonos" busyFileId={null} onDownload={() => undefined} />));
  assert.match(textOf(renderer), /NEW-A/);
  assert.match(textOf(renderer), /NEW-B/);
});

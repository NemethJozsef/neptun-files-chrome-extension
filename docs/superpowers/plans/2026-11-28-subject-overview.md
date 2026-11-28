# Tantárgyi áttekintő nézet Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A bal oldali fát félév → tantárgy szintre egyszerűsíteni, és a kiválasztott tantárgy összes fájlját dinamikusan szűrhető, rendezhető közös táblában megjeleníteni.

**Architecture:** A kiválasztás egysége `GroupedSubject`; a fájlsorok tiszta segédfüggvényekkel lapos `SubjectFileEntry` elemekké alakulnak. A React-komponensek csak a kiválasztást, kurzusszűrőt és rendezési állapotot kezelik; a Neptun-adatbetöltés és letöltés változatlan marad.

**Tech Stack:** React 18, TypeScript, Vite, Lucide React, Node test runner + tsx

**Spec:** `docs/superpowers/specs/2026-11-28-subject-overview-design.md`

## Global Constraints

- Nincs beégetett tárgy-, kurzus- vagy közösségitér-azonosító.
- Az alapértelmezett sorrend feltöltési dátum szerint csökkenő.
- A bal oldali navigáció nem jelenít meg kurzus- vagy mappaszintet.
- A Neptun API- és letöltési folyamat nem változik.
- A felület magyar nyelvű és a jóváhagyott mockup vizuális rendszerét követi.

## Review Focus

- Üres tantárgy: kiválasztható marad, és érthető üres állapot jelenik meg.
- Hibás dátum: nem töri meg a rendezést; a sor stabilan, a név szerinti másodlagos kulccsal marad meg.
- Azonos fájlnevek külön kurzusban/mappában: külön sorok maradnak egyedi fájlazonosítóval.
- Keresés aktív kurzusszűrő mellett: a két szűrés metszete látszik.
- Frissítéskor eltűnő kiválasztott tantárgy: automatikusan az első aktuális tantárgy választódik ki.

---

### Task 1: Tantárgyi fájlsorok és rendezési modell

**Files:**
- Modify: `src/shared/types.ts`
- Create: `src/dashboard/subjectFiles.ts`
- Create: `tests/subjectFiles.test.ts`

**Interfaces:**
- Consumes: `GroupedSubject`, `NeptunCourse`, `NeptunFolder`, `NeptunFile`
- Produces: `SubjectFileEntry`, `FileSort`, `filesForSubject(subject)`, `filterSubjectFiles(entries, courseId, query)`, `sortSubjectFiles(entries, sort)`

- [ ] **Step 1: Write failing tests** for flattening course/folder metadata, preserving duplicate names, course/query intersection, all four sorts, invalid dates, and empty subjects.
- [ ] **Step 2: Run `npm test` and verify the new tests fail because the module/interfaces do not exist.**
- [ ] **Step 3: Implement the minimal pure data functions and types.** Use Hungarian `localeCompare`; use filename as deterministic secondary key.
- [ ] **Step 4: Run `npm test` and verify all tests pass.**

### Task 2: Tantárgyszintű navigáció és kiválasztás

**Files:**
- Modify: `src/dashboard/tree.ts`
- Modify: `src/dashboard/App.tsx`
- Modify: `src/dashboard/components/TreePane.tsx`
- Test: `tests/tree.test.ts`

**Interfaces:**
- Consumes: `GroupedTerm[]`, `GroupedSubject`
- Produces: `findFirstSubject(terms)`, `findSubject(terms, key)`, subject-key selection callbacks

- [ ] **Step 1: Write failing tests** for first-subject selection, lookup and subject visibility under filename/course/folder searches.
- [ ] **Step 2: Run `npm test` and verify the tests fail for the missing helpers.**
- [ ] **Step 3: Implement helpers and change `App` selection state from folder to subject key.** Refresh must preserve a still-existing subject and otherwise choose the first current subject.
- [ ] **Step 4: Replace nested subject/course/folder details with one subject button per row under open term sections.**
- [ ] **Step 5: Run `npm test` and `npm run build`; both must pass.**

### Task 3: Összesített fájltábla, kurzusszűrők és rendezés

**Files:**
- Modify: `src/dashboard/components/FilePane.tsx`
- Modify: `src/dashboard/App.tsx`
- Modify: `src/dashboard/styles.css`

**Interfaces:**
- Consumes: Task 1 `SubjectFileEntry` and sort/filter functions; selected `GroupedSubject`
- Produces: aggregate subject view with dynamic single-select course filters and sortable table

- [ ] **Step 1: Add component behavior against the tested pure functions:** default `uploaded-desc`, reset course filter when subject changes, hide the course-filter group for fewer than two courses.
- [ ] **Step 2: Render breadcrumb, subject title, aggregate counts, dynamic course buttons and the six-column table.** Download continues to receive the original `NeptunFile`.
- [ ] **Step 3: Add the four-option sort select and clickable `Név`/`Feltöltve` headers with accessible `aria-sort`.**
- [ ] **Step 4: Style selected subject, compact course filters, sort control, course badges and responsive table to match the approved mockup.**
- [ ] **Step 5: Run `npm test` and `npm run build`; both must pass.**

### Task 4: Production verification and documentation

**Files:**
- Modify: `README.md`
- Verify: `dist/**`

**Interfaces:**
- Consumes: completed subject overview
- Produces: rebuilt local extension and usage documentation

- [ ] **Step 1: Update README with the subject-level navigation, course filters and sort behavior.**
- [ ] **Step 2: Run `npm test`, `npm run build`, and `git diff --check`.**
- [ ] **Step 3: Inspect the built bundle for the new labels and verify no historical hardcoded Neptun filter UUID is present.**
- [ ] **Step 4: Load or preview the dashboard and visually compare it with `assets/design/neptun-file-browser-subject-overview-v2.png`; record any unverified live-Neptun limitation.**

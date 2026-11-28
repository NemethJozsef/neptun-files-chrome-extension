# Neptun File Browser Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a private, locally installed Chrome extension that shows the logged-in user's Neptun course documents in a separate file-manager tab and supports direct, single-file Chrome downloads.

**Architecture:** A Manifest V3 service worker coordinates a Neptun content entry point and a React dashboard. Sensitive API calls run in the logged-in Neptun tab's MAIN world so the access token never leaves that page; only sanitized tree data crosses into the extension.

**Tech Stack:** TypeScript, React, Vite, Manifest V3, Chrome Extensions APIs, Lucide React.

**Spec:** `docs/superpowers/specs/2026-11-28-neptun-file-browser-design.md`

## Global Constraints

- Install locally as an unpacked extension; no store publication.
- Limit host access to `https://neptun.gde.hu/*`.
- Never persist, log, return, or message the Neptun access token.
- Keep all user data in memory only.
- Do not use external servers, telemetry, remote code, or write APIs.
- First release supports individual direct downloads only.

## Review Focus

- Missing or expired `sessionStorage.access_token` must produce a useful login message.
- Stale course IDs must never be cached; refresh must fetch current IDs.
- A course with no folders and a folder with no files must remain visible and understandable.
- A malformed course name must remain accessible under an fallback group.
- One failed course request must preserve all successful course data and show a partial-error state.

---

### Task 1: Extension scaffold and build pipeline

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `dashboard.html`
- Create: `public/manifest.json`
- Create: `src/vite-env.d.ts`

**Produces:** Predictable `dist/assets/background.js` and `dist/assets/content.js` entries plus the dashboard bundle and manifest.

- [ ] Create the Vite/React/TypeScript project metadata.
- [ ] Configure named Rollup inputs for dashboard, background, and content entries.
- [ ] Configure deterministic entry filenames required by the extension manifest.
- [ ] Declare only `scripting`, `tabs`, and the Neptun host permissions.

### Task 2: Shared domain model and Neptun MAIN-world client

**Files:**
- Create: `src/shared/types.ts`
- Create: `src/neptun/mainWorldClient.ts`
- Create: `src/background.ts`

**Interfaces:**
- Produces: `CourseTree`, `LoadTreeResult`, `FileActionRequest`, `FileActionResult`.
- Produces: self-contained `loadNeptunTreeInPage()` and `performFileActionInPage()` functions suitable for `chrome.scripting.executeScript`.

- [ ] Define the sanitized tree and runtime message types.
- [ ] Implement authenticated request helpers that read the token only inside MAIN world execution.
- [ ] Page through current virtual spaces, filter courses, and parse term/subject/course identity.
- [ ] Load folders and files with bounded concurrency and partial-error capture.
- [ ] Implement open/download Blob handling inside the Neptun page.
- [ ] Route runtime messages and focus or create a single dashboard tab.

### Task 3: Dashboard data state and file-manager interface

**Files:**
- Create: `src/dashboard/main.tsx`
- Create: `src/dashboard/App.tsx`
- Create: `src/dashboard/useCourseTree.ts`
- Create: `src/dashboard/tree.ts`
- Create: `src/dashboard/components/Header.tsx`
- Create: `src/dashboard/components/TreePane.tsx`
- Create: `src/dashboard/components/FilePane.tsx`
- Create: `src/dashboard/components/StatusBar.tsx`
- Create: `src/dashboard/styles.css`

**Interfaces:**
- Consumes: runtime messages defined in `src/shared/types.ts`.
- Produces: searchable subject/course/folder tree and selected-folder file table.

- [ ] Implement loading, success, partial-error, session-expired, and retry states.
- [ ] Group courses by term and subject without discarding malformed names.
- [ ] Implement accessible expansion and folder selection in the tree.
- [ ] Implement search across terms, subjects, courses, folders, and files.
- [ ] Implement the compact file table with open and download controls.
- [ ] Implement responsive behavior and the visual tokens from the concept image.

### Task 4: Neptun entry point

**Files:**
- Create: `src/content.ts`

**Interfaces:**
- Produces: one idempotently inserted Neptun „Fájlkezelő” button that sends `OPEN_DASHBOARD`.

- [ ] Insert a fixed, accessible launcher without modifying Neptun application state.
- [ ] Prevent duplicate launchers during single-page navigation.
- [ ] Match the dashboard's blue visual language while remaining unobtrusive.

### Task 5: Local installation package and user handoff

**Files:**
- Create: `README.md`
- Create: `.gitignore`
- Modify: generated `dist/` through the build pipeline.

- [ ] Document local installation through `chrome://extensions` and „Kicsomagolt bővítmény betöltése”.
- [ ] Document the required logged-in Neptun tab and refresh behavior.
- [ ] Document the privacy boundary and permissions.
- [ ] Produce the unpacked `dist/` directory for direct installation.

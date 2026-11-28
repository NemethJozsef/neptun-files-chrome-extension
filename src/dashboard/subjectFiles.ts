import type { FileSort, GroupedSubject, SubjectFileEntry } from "../shared/types";
import { itemMatchesQuery } from "./tree";

export function filesForSubject(subject: GroupedSubject): SubjectFileEntry[] {
  return subject.courses.flatMap((course) =>
    course.folders.flatMap((folder) =>
      folder.files.map((file) => ({ file, folder, course })),
    ),
  );
}

export function filterSubjectFiles(
  entries: SubjectFileEntry[],
  courseId: string | null,
  query: string,
): SubjectFileEntry[] {
  const contextMatches = entries.some((entry) => itemMatchesQuery([
    entry.course.term,
    entry.course.subjectName,
    entry.course.subjectCode,
  ], query));
  return entries.filter((entry) => {
    if (courseId && entry.course.virtualSpaceId !== courseId) return false;
    return contextMatches || itemMatchesQuery([
      entry.file.name,
      entry.file.description,
      entry.course.courseCode,
      entry.course.fullName,
      entry.folder.name,
      entry.folder.description,
    ], query);
  });
}

function compareName(a: SubjectFileEntry, b: SubjectFileEntry): number {
  return a.file.name.localeCompare(b.file.name, "hu")
    || a.course.courseCode.localeCompare(b.course.courseCode, "hu")
    || a.folder.name.localeCompare(b.folder.name, "hu")
    || a.file.id.localeCompare(b.file.id, "hu");
}

export function sortSubjectFiles(entries: SubjectFileEntry[], sort: FileSort): SubjectFileEntry[] {
  return [...entries].sort((a, b) => {
    if (sort === "name-asc") return compareName(a, b);
    if (sort === "name-desc") return -compareName(a, b);

    const aTime = Date.parse(a.file.uploadDate);
    const bTime = Date.parse(b.file.uploadDate);
    const aValid = Number.isFinite(aTime);
    const bValid = Number.isFinite(bTime);
    if (aValid !== bValid) return aValid ? -1 : 1;
    if (aValid && bValid && aTime !== bTime) {
      return sort === "uploaded-desc" ? bTime - aTime : aTime - bTime;
    }
    return compareName(a, b);
  });
}

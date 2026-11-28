import type { GroupedSubject, GroupedTerm, NeptunCourse, NeptunFolder } from "../shared/types";

export function groupCourses(courses: NeptunCourse[]): GroupedTerm[] {
  const terms = new Map<string, Map<string, GroupedSubject>>();
  for (const course of courses) {
    const subjects = terms.get(course.term) ?? new Map<string, GroupedSubject>();
    const key = `${course.term}::${course.subjectCode}`;
    const subject = subjects.get(key) ?? {
      key,
      name: course.subjectName,
      code: course.subjectCode,
      courses: [],
    };
    subject.courses.push(course);
    subjects.set(key, subject);
    terms.set(course.term, subjects);
  }

  return [...terms.entries()]
    .sort(([a], [b]) => b.localeCompare(a, "hu"))
    .map(([name, subjects]) => ({
      name,
      subjects: [...subjects.values()]
        .map((subject) => ({
          ...subject,
          courses: [...subject.courses].sort((a, b) => a.courseCode.localeCompare(b.courseCode, "hu")),
        }))
        .sort((a, b) => a.name.localeCompare(b.name, "hu")),
    }));
}

export function findFirstFolder(terms: GroupedTerm[]): NeptunFolder | undefined {
  for (const term of terms) {
    for (const subject of term.subjects) {
      for (const course of subject.courses) {
        if (course.folders[0]) return course.folders[0];
      }
    }
  }
  return undefined;
}

export function findFirstSubject(terms: GroupedTerm[]): GroupedSubject | undefined {
  return terms.find((term) => term.subjects.length)?.subjects[0];
}

export function findSubject(terms: GroupedTerm[], subjectKey: string | undefined): GroupedSubject | undefined {
  if (!subjectKey) return undefined;
  for (const term of terms) {
    const subject = term.subjects.find((candidate) => candidate.key === subjectKey);
    if (subject) return subject;
  }
  return undefined;
}

export function reconcileSubjectKey(terms: GroupedTerm[], subjectKey: string | undefined): string | undefined {
  return findSubject(terms, subjectKey)?.key ?? findFirstSubject(terms)?.key;
}

export function subjectMatchesQuery(termName: string, subject: GroupedSubject, query: string): boolean {
  return itemMatchesQuery([
    termName,
    subject.name,
    subject.code,
    ...subject.courses.flatMap((course) => [
      course.fullName,
      course.courseCode,
      ...course.folders.flatMap((folder) => [
        folder.name,
        folder.description,
        ...folder.files.flatMap((file) => [file.name, file.description]),
      ]),
    ]),
  ], query);
}

export function pathForFolder(terms: GroupedTerm[], folderId: string): string[] {
  for (const term of terms) {
    for (const subject of term.subjects) {
      for (const course of subject.courses) {
        const folder = course.folders.find((candidate) => candidate.id === folderId);
        if (folder) return [term.name, subject.name, course.courseCode, folder.name];
      }
    }
  }
  return [];
}

export function itemMatchesQuery(values: Array<string | undefined>, query: string): boolean {
  if (!query.trim()) return true;
  const normalized = query.trim().toLocaleLowerCase("hu");
  return values.some((value) => value?.toLocaleLowerCase("hu").includes(normalized));
}

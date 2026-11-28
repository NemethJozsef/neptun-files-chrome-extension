export type FileAction = "download";

export interface NeptunFile {
  id: string;
  name: string;
  sizeKb: number;
  uploadDate: string;
  downloadCounter: number;
  description: string;
}

export interface NeptunFolder {
  id: string;
  name: string;
  sizeKb: number;
  lastModified: string;
  description: string;
  files: NeptunFile[];
  error?: string;
}

export interface NeptunCourse {
  virtualSpaceId: string;
  fullName: string;
  subjectName: string;
  subjectCode: string;
  courseCode: string;
  term: string;
  folders: NeptunFolder[];
  error?: string;
}

export interface CourseTree {
  courses: NeptunCourse[];
  loadedAt: string;
  partialErrors: number;
}

export type LoadTreeResult =
  | { ok: true; tree: CourseTree; sourceTabId: number }
  | { ok: false; code: "NO_TAB" | "NOT_LOGGED_IN" | "LOAD_FAILED"; message: string };

export type FileActionResult =
  | { ok: true }
  | { ok: false; code: "NO_TAB" | "NOT_LOGGED_IN" | "ACTION_FAILED"; message: string };

export type RuntimeRequest =
  | { type: "OPEN_DASHBOARD" }
  | { type: "LOAD_TREE" }
  | { type: "FILE_ACTION"; action: FileAction; fileId: string; fileName: string; sourceTabId: number };

export type RuntimeEvent =
  | { type: "DOWNLOAD_STATUS"; state: "complete" | "error"; message: string };

export interface GroupedSubject {
  key: string;
  name: string;
  code: string;
  courses: NeptunCourse[];
}

export interface GroupedTerm {
  name: string;
  subjects: GroupedSubject[];
}

export interface SubjectFileEntry {
  file: NeptunFile;
  folder: NeptunFolder;
  course: NeptunCourse;
}

export type FileSort = "uploaded-desc" | "uploaded-asc" | "name-asc" | "name-desc";

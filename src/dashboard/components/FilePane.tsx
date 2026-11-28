import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  File,
  FileArchive,
  FileCode2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Presentation,
  Video,
} from "lucide-react";
import type { FileSort, GroupedSubject, NeptunFile } from "../../shared/types";
import { filesForSubject, filterSubjectFiles, sortSubjectFiles } from "../subjectFiles";

interface FilePaneProps {
  subject?: GroupedSubject;
  path: string[];
  query: string;
  busyFileId: string | null;
  onDownload: (file: NeptunFile) => void;
}

function extension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > -1 ? name.slice(dot + 1).toUpperCase() : "FÁJL";
}

function formatSize(kb: number): string {
  if (kb >= 1024 * 1024) return `${(kb / 1024 / 1024).toLocaleString("hu-HU", { maximumFractionDigits: 2 })} GB`;
  if (kb >= 1024) return `${(kb / 1024).toLocaleString("hu-HU", { maximumFractionDigits: 2 })} MB`;
  return `${kb.toLocaleString("hu-HU")} KB`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("hu-HU", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function FileIcon({ name }: { name: string }) {
  const ext = extension(name).toLowerCase();
  if (["pdf", "doc", "docx", "txt"].includes(ext)) return <FileText />;
  if (["xls", "xlsx", "csv", "accdb"].includes(ext)) return <FileSpreadsheet />;
  if (["ppt", "pptx", "ppsx"].includes(ext)) return <Presentation />;
  if (["zip", "rar", "7z"].includes(ext)) return <FileArchive />;
  if (["mp4", "mov", "webm"].includes(ext)) return <Video />;
  if (["py", "js", "ts", "java", "html", "css"].includes(ext)) return <FileCode2 />;
  return <File />;
}

function SortDirectionIcon({ direction }: { direction: "ascending" | "descending" | "none" }) {
  if (direction === "ascending") return <ArrowUp aria-hidden="true" />;
  if (direction === "descending") return <ArrowDown aria-hidden="true" />;
  return <ArrowUpDown aria-hidden="true" />;
}

const sortLabels: Record<FileSort, string> = {
  "uploaded-desc": "Feltöltés dátuma ↓",
  "uploaded-asc": "Feltöltés dátuma ↑",
  "name-asc": "Név szerint A–Z",
  "name-desc": "Név szerint Z–A",
};

export function FilePane({ subject, path, query, busyFileId, onDownload }: FilePaneProps) {
  const [courseId, setCourseId] = useState<string | null>(null);
  const [sort, setSort] = useState<FileSort>("uploaded-desc");
  const entries = useMemo(() => subject ? filesForSubject(subject) : [], [subject]);
  const courseIds = subject?.courses.map((course) => course.virtualSpaceId).join("|") ?? "";
  const effectiveCourseId = courseId && subject?.courses.some((course) => course.virtualSpaceId === courseId)
    ? courseId
    : null;

  useEffect(() => setCourseId(null), [subject?.key]);
  useEffect(() => {
    if (courseId && !courseIds.split("|").includes(courseId)) setCourseId(null);
  }, [courseId, courseIds]);

  const files = useMemo(
    () => sortSubjectFiles(filterSubjectFiles(entries, effectiveCourseId, query), sort),
    [effectiveCourseId, entries, query, sort],
  );
  const totalSizeKb = entries.reduce((total, entry) => total + entry.file.sizeKb, 0);
  const courseCounts = new Map<string, number>();
  for (const entry of entries) {
    courseCounts.set(entry.course.virtualSpaceId, (courseCounts.get(entry.course.virtualSpaceId) ?? 0) + 1);
  }

  if (!subject) {
    return (
      <main className="file-pane empty-selection">
        <FolderOpen aria-hidden="true" />
        <h1>Válassz egy tantárgyat</h1>
        <p>A tantárgy összes fájlja itt jelenik meg.</p>
      </main>
    );
  }

  const partialErrorCount = subject.courses.reduce(
    (total, course) => total + Number(Boolean(course.error)) + course.folders.filter((folder) => folder.error).length,
    0,
  );
  const fileCountLabel = partialErrorCount > 0
    ? entries.length > 0 ? `${entries.length}+ fájl` : "A fájlok száma nem állapítható meg"
    : `${entries.length} fájl`;
  const incompleteEmptyState = partialErrorCount > 0 && !query && !effectiveCourseId;
  const nameSortDirection = sort === "name-asc" ? "ascending" : sort === "name-desc" ? "descending" : "none";
  const uploadedSortDirection = sort === "uploaded-asc" ? "ascending" : sort === "uploaded-desc" ? "descending" : "none";
  const toggleNameSort = () => setSort((current) => current === "name-asc" ? "name-desc" : "name-asc");
  const toggleUploadedSort = () => setSort((current) => current === "uploaded-desc" ? "uploaded-asc" : "uploaded-desc");

  return (
    <main className="file-pane">
      <div className="breadcrumbs" aria-label="Elérési út">
        {path.map((part, index) => <span key={`${part}-${index}`}>{part}</span>)}
      </div>
      <div className="subject-title">
        <FolderOpen aria-hidden="true" />
        <div>
          <h1>{subject.name}</h1>
          <p>
            {fileCountLabel} · {subject.courses.length} kurzus · {formatSize(totalSizeKb)}
            <span className="overview-badge">Áttekintő nézet</span>
          </p>
        </div>
      </div>

      <div className="subject-toolbar">
        {subject.courses.length > 1 && (
          <div className="course-filters" role="group" aria-label="Kurzus szűrése">
            <span>Kurzus:</span>
            <button type="button" className={!effectiveCourseId ? "active" : ""} aria-pressed={!effectiveCourseId} onClick={() => setCourseId(null)}>
              Összes ({entries.length})
            </button>
            {subject.courses.map((course) => (
              <button
                type="button"
                className={effectiveCourseId === course.virtualSpaceId ? "active" : ""}
                aria-pressed={effectiveCourseId === course.virtualSpaceId}
                key={course.virtualSpaceId}
                onClick={() => setCourseId(course.virtualSpaceId)}
              >
                {course.courseCode} ({courseCounts.get(course.virtualSpaceId) ?? 0})
              </button>
            ))}
          </div>
        )}
        <label className="sort-control">
          <span>Rendezés:</span>
          <select aria-label="Fájlok rendezése" value={sort} onChange={(event) => setSort(event.target.value as FileSort)}>
            {(Object.keys(sortLabels) as FileSort[]).map((value) => <option value={value} key={value}>{sortLabels[value]}</option>)}
          </select>
        </label>
      </div>

      {partialErrorCount > 0 && (
        <div className="inline-error">{partialErrorCount} dokumentumforrás nem volt teljesen betölthető. Próbáld meg a Frissítés gombbal újra.</div>
      )}

      {files.length ? (
        <div className="file-table-wrap">
          <table className="file-table subject-file-table">
            <thead>
              <tr>
                <th aria-sort={nameSortDirection}>
                  <button type="button" className="sort-heading" onClick={toggleNameSort}>Név <SortDirectionIcon direction={nameSortDirection} /></button>
                </th>
                <th>Kurzus</th>
                <th>Mappa</th>
                <th>Típus</th>
                <th>Méret</th>
                <th aria-sort={uploadedSortDirection}>
                  <button type="button" className="sort-heading" onClick={toggleUploadedSort}>Feltöltve <SortDirectionIcon direction={uploadedSortDirection} /></button>
                </th>
                <th><span className="sr-only">Műveletek</span></th>
              </tr>
            </thead>
            <tbody>
              {files.map(({ file, course, folder }) => {
                const busy = busyFileId !== null;
                return (
                  <tr key={`${course.virtualSpaceId}:${folder.id}:${file.id}`}>
                    <td className="file-name"><FileIcon name={file.name} /><span title={file.name}>{file.name}</span></td>
                    <td><span className="course-badge">{course.courseCode}</span></td>
                    <td className="folder-name" title={folder.name}>{folder.name}</td>
                    <td>{extension(file.name)}</td>
                    <td>{formatSize(file.sizeKb)}</td>
                    <td>{formatDate(file.uploadDate)}</td>
                    <td className="file-actions">
                      <button type="button" title="Közvetlen letöltés" aria-label={`${file.name} közvetlen letöltése`} disabled={busy} onClick={() => onDownload(file)}><Download /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-folder">
          <File aria-hidden="true" />
          <h2>{incompleteEmptyState ? "A fájlok nem tölthetők be teljesen" : query || effectiveCourseId ? "Nincs találat" : "A tantárgyhoz jelenleg nincs fájl"}</h2>
          <p>{incompleteEmptyState ? "A hiányzó dokumentumforrások miatt a teljes fájllista jelenleg nem állapítható meg." : query || effectiveCourseId ? "A kiválasztott szűrésnek nincs megfelelő fájlja." : "A Neptunban ehhez a tantárgyhoz még nem töltöttek fel dokumentumot."}</p>
        </div>
      )}
    </main>
  );
}

import { AlertCircle, BookOpen, ChevronDown, FolderOpen, GraduationCap } from "lucide-react";
import type { GroupedSubject, GroupedTerm } from "../../shared/types";
import { subjectMatchesQuery } from "../tree";

interface TreePaneProps {
  terms: GroupedTerm[];
  selectedSubjectKey?: string;
  query: string;
  onSelectSubject: (subject: GroupedSubject) => void;
}

export function TreePane({ terms, selectedSubjectKey, query, onSelectSubject }: TreePaneProps) {
  return (
    <aside className="tree-pane" aria-label="Neptun dokumentumok">
      <div className="tree-heading"><FolderOpen aria-hidden="true" /> Neptun dokumentumok</div>
      <nav className="tree-scroll">
        {terms.map((term) => {
          const visibleSubjects = term.subjects.filter((subject) => subjectMatchesQuery(term.name, subject, query));
          if (!visibleSubjects.length) return null;
          return (
            <details className="tree-level term-level" open key={term.name}>
              <summary><ChevronDown className="disclosure" /><GraduationCap /> <span>{term.name}</span></summary>
              {visibleSubjects.map((subject) => {
                const hasError = subject.courses.some((course) =>
                  Boolean(course.error) || course.folders.some((folder) => Boolean(folder.error)),
                );
                return (
                  <button
                    type="button"
                    className={`subject-row ${selectedSubjectKey === subject.key ? "selected" : ""}`}
                    aria-current={selectedSubjectKey === subject.key ? "page" : undefined}
                    key={subject.key}
                    onClick={() => onSelectSubject(subject)}
                  >
                    <BookOpen aria-hidden="true" />
                    <span>{subject.name}</span>
                    {hasError && <AlertCircle className="tree-warning" aria-label="Részleges betöltési hiba" />}
                  </button>
                );
              })}
            </details>
          );
        })}
      </nav>
    </aside>
  );
}

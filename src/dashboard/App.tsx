import { useEffect, useMemo, useState } from "react";
import { FilePane } from "./components/FilePane";
import { Header } from "./components/Header";
import { StatusBar } from "./components/StatusBar";
import { TreePane } from "./components/TreePane";
import { findSubject, groupCourses, reconcileSubjectKey } from "./tree";
import { useCourseTree } from "./useCourseTree";

export function App() {
  const { tree, state, message, fileBusy, refresh, runFileAction } = useCourseTree();
  const [query, setQuery] = useState("");
  const [selectedSubjectKey, setSelectedSubjectKey] = useState<string>();
  const terms = useMemo(() => groupCourses(tree?.courses ?? []), [tree]);
  const selectedSubject = useMemo(() => findSubject(terms, selectedSubjectKey), [terms, selectedSubjectKey]);
  const selectedTermName = terms.find((term) => term.subjects.some((subject) => subject.key === selectedSubject?.key))?.name;

  useEffect(() => {
    const reconciledKey = reconcileSubjectKey(terms, selectedSubjectKey);
    if (reconciledKey !== selectedSubjectKey) setSelectedSubjectKey(reconciledKey);
  }, [terms, selectedSubjectKey]);

  return (
    <div className="app-shell">
      <Header query={query} loading={state === "loading"} onQueryChange={setQuery} onRefresh={() => void refresh()} />
      {state === "error" && !tree ? (
        <main className="fatal-state">
          <div className="fatal-illustration" aria-hidden="true">!</div>
          <h1>A dokumentumok nem tölthetők be</h1>
          <p>{message}</p>
          <button className="primary-button" type="button" onClick={() => void refresh()}>Újrapróbálás</button>
        </main>
      ) : (
        <div className="workspace">
          <TreePane
            terms={terms}
            selectedSubjectKey={selectedSubject?.key}
            query={query}
            onSelectSubject={(subject) => setSelectedSubjectKey(subject.key)}
          />
          <FilePane
            subject={selectedSubject}
            path={selectedSubject && selectedTermName ? [selectedTermName, selectedSubject.name] : []}
            query={query}
            busyFileId={fileBusy}
            onDownload={(file) => void runFileAction(file, "download")}
          />
        </div>
      )}
      <StatusBar state={state} message={message} loadedAt={tree?.loadedAt} />
    </div>
  );
}

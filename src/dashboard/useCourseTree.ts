import { useCallback, useEffect, useState } from "react";
import type { CourseTree, FileAction, FileActionResult, LoadTreeResult, NeptunFile, RuntimeEvent } from "../shared/types";
import { demoTree } from "./demo";

type LoadState = "loading" | "ready" | "error";

export function hasRuntimeMessaging(runtime: typeof chrome.runtime | undefined): runtime is typeof chrome.runtime {
  return Boolean(runtime?.onMessage);
}

function sendMessage<T>(message: unknown): Promise<T> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response: T) => {
      const error = chrome.runtime.lastError;
      if (error) reject(new Error(error.message));
      else resolve(response);
    });
  });
}

export function useCourseTree() {
  const [tree, setTree] = useState<CourseTree | null>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [message, setMessage] = useState("Kurzusok és dokumentumok betöltése…");
  const [fileBusy, setFileBusy] = useState<string | null>(null);
  const [sourceTabId, setSourceTabId] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    setState("loading");
    setMessage("Kurzusok és dokumentumok betöltése…");
    try {
      const runtime = typeof chrome === "undefined" ? undefined : chrome.runtime;
      if (import.meta.env.DEV && !runtime?.id) {
        setTree({ ...demoTree, loadedAt: new Date().toISOString() });
        setSourceTabId(0);
        setState("ready");
        setMessage("Fejlesztői előnézet betöltve.");
        return;
      }
      const result = await sendMessage<LoadTreeResult>({ type: "LOAD_TREE" });
      if (!result.ok) throw new Error(result.message);
      setTree(result.tree);
      setSourceTabId(result.sourceTabId);
      setState("ready");
      setMessage(result.tree.partialErrors ? `${result.tree.partialErrors} elem nem volt betölthető.` : "Minden dokumentum betöltve.");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "A betöltés sikertelen.");
    }
  }, []);

  const runFileAction = useCallback(async (file: NeptunFile, action: FileAction) => {
    if (fileBusy !== null) return;
    setFileBusy(file.id);
    try {
      if (import.meta.env.DEV && (!chrome.runtime || !chrome.runtime.id)) {
        setMessage(`Letöltés előnézet: ${file.name}`);
        return;
      }
      if (sourceTabId === null) throw new Error("Frissítsd a dokumentumlistát a letöltés előtt.");
      const result = await sendMessage<FileActionResult>({
        type: "FILE_ACTION",
        action,
        fileId: file.id,
        fileName: file.name,
        sourceTabId,
      });
      if (!result.ok) throw new Error(result.message);
      setMessage(`Letöltés elindítva: ${file.name}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "A fájlművelet sikertelen.");
    } finally {
      setFileBusy(null);
    }
  }, [fileBusy, sourceTabId]);

  useEffect(() => void refresh(), [refresh]);

  useEffect(() => {
    const runtime = typeof chrome === "undefined" ? undefined : chrome.runtime;
    if (!hasRuntimeMessaging(runtime)) return;
    const listener = (event: RuntimeEvent) => {
      if (event.type === "DOWNLOAD_STATUS") setMessage(event.message);
    };
    runtime.onMessage.addListener(listener);
    return () => runtime.onMessage.removeListener(listener);
  }, []);

  return { tree, state, message, fileBusy, refresh, runFileAction };
}

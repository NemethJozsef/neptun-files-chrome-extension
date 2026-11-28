import { getAuthTokenInPage, loadNeptunTreeInPage } from "./neptun/mainWorldClient";
import { isSupportedNeptunUrl, NEPTUN_DOWNLOAD_URL, NEPTUN_STUDENT_TAB_QUERY } from "./neptun/config";
import type { FileActionResult, LoadTreeResult, RuntimeRequest } from "./shared/types";

const dashboardUrl = chrome.runtime.getURL("dashboard.html");
let preferredNeptunTabId: number | undefined;

async function openDashboard(refreshExisting = false): Promise<void> {
  const existing = await chrome.tabs.query({ url: dashboardUrl });
  if (existing[0]?.id) {
    if (refreshExisting) await chrome.tabs.reload(existing[0].id);
    await chrome.tabs.update(existing[0].id, { active: true });
    if (existing[0].windowId) await chrome.windows.update(existing[0].windowId, { focused: true });
    return;
  }
  await chrome.tabs.create({ url: dashboardUrl });
}

function isNeptunTab(tab: chrome.tabs.Tab | undefined): tab is chrome.tabs.Tab & { id: number } {
  return Boolean(tab?.id && isSupportedNeptunUrl(tab.url));
}

async function findNeptunTab(): Promise<chrome.tabs.Tab | undefined> {
  if (preferredNeptunTabId !== undefined) {
    try {
      const preferred = await chrome.tabs.get(preferredNeptunTabId);
      if (isNeptunTab(preferred)) return preferred;
    } catch {
      preferredNeptunTabId = undefined;
    }
  }
  const tabs = await chrome.tabs.query({ url: NEPTUN_STUDENT_TAB_QUERY });
  return tabs.filter(isNeptunTab).sort((a, b) => (b.lastAccessed ?? 0) - (a.lastAccessed ?? 0))[0];
}

async function loadTree(): Promise<LoadTreeResult> {
  const tab = await findNeptunTab();
  if (!isNeptunTab(tab)) {
    return { ok: false, code: "NO_TAB", message: "Nyisd meg a Neptunt, és jelentkezz be." };
  }
  try {
    const [execution] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      world: "MAIN",
      func: loadNeptunTreeInPage,
    });
    const result = execution?.result;
    if (!result) return { ok: false, code: "LOAD_FAILED", message: "A Neptun nem adott vissza dokumentumadatot." };
    if (!result.ok) {
      return {
        ok: false,
        code: result.code,
        message: result.code === "NOT_LOGGED_IN"
          ? "A Neptun-munkamenet lejárt. Jelentkezz be, majd frissítsd a fájlkezelőt."
          : result.message,
      };
    }
    preferredNeptunTabId = tab.id;
    return { ok: true, tree: result.tree, sourceTabId: tab.id };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, code: "LOAD_FAILED", message: `A dokumentumok betöltése sikertelen: ${message}` };
  }
}

function safeFilename(name: string): string {
  const sanitized = name.replace(/[\\/:*?"<>|\u0000-\u001F]/g, "_").trim();
  return sanitized || "neptun-dokumentum";
}

async function runFileDownload(request: Extract<RuntimeRequest, { type: "FILE_ACTION" }>): Promise<FileActionResult> {
  let tab: chrome.tabs.Tab;
  try {
    tab = await chrome.tabs.get(request.sourceTabId);
  } catch {
    return { ok: false, code: "NO_TAB", message: "A dokumentumlistát szolgáltató Neptun-lap már nincs nyitva." };
  }
  if (!isNeptunTab(tab)) {
    return { ok: false, code: "NO_TAB", message: "A dokumentumlistát szolgáltató Neptun-lap már nincs nyitva." };
  }

  try {
    const [execution] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      world: "MAIN",
      func: getAuthTokenInPage,
    });
    const tokenResult = execution?.result;
    if (!tokenResult?.ok) {
      return { ok: false, code: "NOT_LOGGED_IN", message: "A Neptun-munkamenet lejárt. Jelentkezz be újra." };
    }

    await chrome.downloads.download({
      url: NEPTUN_DOWNLOAD_URL,
      method: "POST",
      headers: [
        { name: "Authorization", value: `Bearer ${tokenResult.token}` },
        { name: "Content-Type", value: "application/json" },
      ],
      body: JSON.stringify({ documentationIds: [request.fileId] }),
      filename: safeFilename(request.fileName),
      conflictAction: "uniquify",
      saveAs: false,
    });
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, code: "ACTION_FAILED", message: `A közvetlen letöltés nem indult el: ${message}` };
  }
}

chrome.action.onClicked.addListener((tab) => {
  if (isNeptunTab(tab)) preferredNeptunTabId = tab.id;
  void openDashboard(true);
});

chrome.runtime.onMessage.addListener((request: RuntimeRequest, sender, sendResponse) => {
  if (request.type === "OPEN_DASHBOARD") {
    if (isNeptunTab(sender.tab)) preferredNeptunTabId = sender.tab.id;
    void openDashboard(true).then(() => sendResponse({ ok: true }));
    return true;
  }
  if (request.type === "LOAD_TREE") {
    void loadTree().then(sendResponse);
    return true;
  }
  if (request.type === "FILE_ACTION") {
    void runFileDownload(request).then(sendResponse);
    return true;
  }
  return false;
});

chrome.downloads.onChanged.addListener((delta) => {
  if (!delta.error?.current && delta.state?.current !== "complete") return;
  void chrome.downloads.search({ id: delta.id }).then(([item]) => {
    if (!item?.url.includes("/hallgato/api/DocumentContainer/DownloadDocumentationOrZip")) return;
    if (delta.error?.current) {
      const unauthorized = delta.error.current === "SERVER_UNAUTHORIZED";
      void chrome.runtime.sendMessage({
        type: "DOWNLOAD_STATUS",
        state: "error",
        message: unauthorized
          ? "A letöltéshez használt Neptun-munkamenet lejárt. Jelentkezz be, majd frissítsd a fájlkezelőt."
          : `A letöltés megszakadt: ${delta.error.current}`,
      }).catch(() => undefined);
      return;
    }
    const fileName = item.filename.split(/[\\/]/).pop() || "fájl";
    void chrome.runtime.sendMessage({
      type: "DOWNLOAD_STATUS",
      state: "complete",
      message: `Letöltés befejezve: ${fileName}`,
    }).catch(() => undefined);
  });
});

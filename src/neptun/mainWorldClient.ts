import type { CourseTree } from "../shared/types";

type PageLoadResult =
  | { ok: true; tree: CourseTree }
  | { ok: false; code: "NOT_LOGGED_IN" | "LOAD_FAILED"; message: string };

type TokenResult =
  | { ok: true; token: string }
  | { ok: false; code: "NOT_LOGGED_IN"; message: string };

export function getAuthTokenInPage(): TokenResult {
  const token = window.sessionStorage.getItem("access_token");
  return token
    ? { ok: true, token }
    : { ok: false, code: "NOT_LOGGED_IN", message: "A Neptun-munkamenet nem érhető el." };
}

export async function loadNeptunTreeInPage(): Promise<PageLoadResult> {
  try {
    const token = window.sessionStorage.getItem("access_token");
    if (!token) return { ok: false, code: "NOT_LOGGED_IN", message: "A Neptun-munkamenet nem érhető el." };
    const headers = { Authorization: `Bearer ${token}` };

    const api = async <T>(path: string): Promise<T> => {
      const response = await fetch(path, { headers });
      if (response.status === 401) throw new Error("NOT_LOGGED_IN");
      if (!response.ok) {
        const endpoint = path.split("?")[0].split("/").pop() || "ismeretlen végpont";
        let errorSubtype = "";
        try {
          const errorBody = await response.clone().json() as { errorSubType?: unknown };
          if (typeof errorBody.errorSubType === "string") errorSubtype = errorBody.errorSubType;
        } catch {
          // Some Neptun errors have no JSON body; the status and endpoint still identify the request.
        }
        const subtypeSuffix = errorSubtype ? `, ${errorSubtype}` : "";
        throw new Error(`HTTP_${response.status} (${endpoint}${subtypeSuffix})`);
      }
      return (await response.json()) as T;
    };

    const mapLimit = async <T, R>(items: T[], limit: number, worker: (item: T) => Promise<R>): Promise<R[]> => {
      const results = new Array<R>(items.length);
      let nextIndex = 0;
      const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
        while (nextIndex < items.length) {
          const index = nextIndex++;
          results[index] = await worker(items[index]);
        }
      });
      await Promise.all(runners);
      return results;
    };

    interface ApiEnvelope<T> { data: T; }
    interface SearchOption { value?: unknown; }
    interface VirtualSpaceSearchParameters {
      availableVirtualSpaceTypes?: SearchOption[];
      availableVirtualSpaceKinds?: SearchOption[];
    }
    interface Space { virtualSpaceId?: unknown; name?: unknown; type?: unknown; }
    interface Folder {
      documentId: string;
      folderName: string;
      folderSize: number;
      lastModified: string;
      description?: string;
    }
    interface FileItem {
      id: string;
      documentationName: string;
      size: number;
      uploadDate: string;
      downloadCounter: number;
      description?: string;
    }

    const spaces: Space[] = [];
    const seenSpaceIds = new Set<string>();
    const pageSize = 11;
    const searchResponse = await api<ApiEnvelope<VirtualSpaceSearchParameters>>(
      "/hallgato/api/MeetStreetMain/GetVirtualSpaceSearchParameters",
    );
    const searchParameters = searchResponse.data ?? {};
    const availableTypeIds = (searchParameters.availableVirtualSpaceTypes ?? [])
      .map((option) => typeof option.value === "string" ? option.value : "")
      .filter(Boolean);
    const availableKindId = (searchParameters.availableVirtualSpaceKinds ?? [])
      .map((option) => typeof option.value === "string" ? option.value : "")
      .find(Boolean);

    // Mirror the Neptun list page's own defaults, but derive every identifier
    // from the currently authenticated user's search parameters.
    const spaceFilter = new URLSearchParams();
    availableTypeIds.forEach((typeId, index) => spaceFilter.append(`filter.types[${index}]`, typeId));
    spaceFilter.append("filter.states[0]", "opened");
    if (availableKindId) spaceFilter.append("filter.kind", availableKindId);
    spaceFilter.append("sortAndPageModel.name", "asc");
    const spaceBase = `/hallgato/api/MeetStreetMain/GetVirtualSpaces?${spaceFilter.toString()}`;

    for (let firstRow = 0; ; firstRow += pageSize) {
      const page = await api<ApiEnvelope<Space[]>>(
        `${spaceBase}&sortAndPageModel.firstRow=${firstRow}&sortAndPageModel.lastRow=${firstRow + pageSize - 1}`,
      );
      const batch = page.data ?? [];
      let newItems = 0;
      for (const space of batch) {
        const id = typeof space.virtualSpaceId === "string" ? space.virtualSpaceId : "";
        if (id && !seenSpaceIds.has(id)) {
          seenSpaceIds.add(id);
          spaces.push(space);
          newItems += 1;
        }
      }
      if (batch.length < pageSize) break;
      if (newItems === 0) throw new Error("PAGINATION_STALLED");
    }

    let partialErrors = 0;
    const courses = await mapLimit(spaces, 4, async (space) => {
      const virtualSpaceId = typeof space.virtualSpaceId === "string" ? space.virtualSpaceId : "";
      const fullName = typeof space.name === "string" && space.name.trim() ? space.name.trim() : "Névtelen közösségi tér";
      const spaceType = typeof space.type === "string" && space.type.trim() ? space.type.trim() : "Egyéb";
      const match = spaceType === "Kurzus"
        ? fullName.match(/^\s*(.*?)\s*\(([^,]+),\s*([^,]+),\s*([^)]+)\)\s*$/)
        : null;
      const identity = match
        ? { subjectName: match[1].trim(), subjectCode: match[2].trim(), courseCode: match[3].trim(), term: match[4].trim() }
        : spaceType === "Kurzus"
          ? { subjectName: "Egyéb kurzusok", subjectCode: "EGYEB", courseCode: fullName, term: "Ismeretlen félév" }
          : { subjectName: spaceType, subjectCode: spaceType, courseCode: fullName, term: "Egyéb közösségi terek" };

      try {
        const folders: Folder[] = [];
        const seenFolderIds = new Set<string>();
        const folderPageSize = 100;
        for (let firstRow = 0; ; firstRow += folderPageSize) {
          const page = await api<ApiEnvelope<Folder[]>>(
            "/hallgato/api/MeetStreetDocument/GetDocumentsResponse?" +
            `requestModel.virtualSpaceId=${encodeURIComponent(virtualSpaceId)}&` +
            `sortAndFilter.firstRow=${firstRow}&sortAndFilter.lastRow=${firstRow + folderPageSize - 1}&sortAndFilter.folderName=asc`,
          );
          const batch = page.data ?? [];
          let newItems = 0;
          for (const folder of batch) {
            if (folder.documentId && !seenFolderIds.has(folder.documentId)) {
              seenFolderIds.add(folder.documentId);
              folders.push(folder);
              newItems += 1;
            }
          }
          if (batch.length < folderPageSize) break;
          if (newItems === 0) throw new Error("PAGINATION_STALLED");
        }

        const loadedFolders = await mapLimit(folders, 4, async (folder) => {
          try {
            const fileResponse = await api<ApiEnvelope<FileItem[]>>(
              "/hallgato/api/DocumentContainer/GetFolderSharedWithStudentDetailsFiles?" +
              `request.folderId=${encodeURIComponent(folder.documentId)}`,
            );
            return {
              id: folder.documentId,
              name: folder.folderName,
              sizeKb: folder.folderSize,
              lastModified: folder.lastModified,
              description: folder.description ?? "",
              files: (fileResponse.data ?? []).map((file) => ({
                id: file.id,
                name: file.documentationName,
                sizeKb: file.size,
                uploadDate: file.uploadDate,
                downloadCounter: file.downloadCounter,
                description: file.description ?? "",
              })),
            };
          } catch (error) {
            if (error instanceof Error && error.message === "NOT_LOGGED_IN") throw error;
            partialErrors += 1;
            return {
              id: folder.documentId,
              name: folder.folderName,
              sizeKb: folder.folderSize,
              lastModified: folder.lastModified,
              description: folder.description ?? "",
              files: [],
              error: error instanceof Error ? error.message : "Ismeretlen hiba",
            };
          }
        });
        return { virtualSpaceId, fullName, ...identity, folders: loadedFolders };
      } catch (error) {
        if (error instanceof Error && error.message === "NOT_LOGGED_IN") throw error;
        partialErrors += 1;
        return {
          virtualSpaceId,
          fullName,
          ...identity,
          folders: [],
          error: error instanceof Error ? error.message : "Ismeretlen hiba",
        };
      }
    });

    return { ok: true, tree: { courses, loadedAt: new Date().toISOString(), partialErrors } };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Ismeretlen hiba";
    if (message === "NOT_LOGGED_IN") {
      return { ok: false, code: "NOT_LOGGED_IN", message: "A Neptun-munkamenet lejárt." };
    }
    return { ok: false, code: "LOAD_FAILED", message: `A Neptun-adatok lekérése sikertelen: ${message}` };
  }
}

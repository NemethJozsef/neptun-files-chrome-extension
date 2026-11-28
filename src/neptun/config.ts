export const NEPTUN_ORIGIN = "https://neptun.gde.hu";
export const NEPTUN_STUDENT_BASE_URL = `${NEPTUN_ORIGIN}/hallgato`;
export const NEPTUN_STUDENT_TAB_QUERY = `${NEPTUN_STUDENT_BASE_URL}/*`;
export const NEPTUN_DOWNLOAD_URL = `${NEPTUN_STUDENT_BASE_URL}/api/DocumentContainer/DownloadDocumentationOrZip`;

export function isSupportedNeptunUrl(url: string | undefined): boolean {
  return Boolean(url && (url === NEPTUN_STUDENT_BASE_URL || url.startsWith(`${NEPTUN_STUDENT_BASE_URL}/`)));
}

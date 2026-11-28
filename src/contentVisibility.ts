const NEPTUN_ORIGIN = "https://neptun.gde.hu";
const STUDENT_PATH_PREFIX = "/hallgato/";
const LOGIN_PATH = "/hallgato/login";

export function shouldShowLauncher(urlValue: string, accessToken: string | null): boolean {
  if (!accessToken?.trim()) return false;

  try {
    const url = new URL(urlValue);
    const path = url.pathname.replace(/\/+$/, "");
    return url.origin === NEPTUN_ORIGIN
      && path.startsWith(STUDENT_PATH_PREFIX)
      && path !== LOGIN_PATH
      && !path.startsWith(`${LOGIN_PATH}/`);
  } catch {
    return false;
  }
}

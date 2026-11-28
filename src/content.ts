import { sendRuntimeMessageSafely } from "./contentMessaging";
import { shouldShowLauncher } from "./contentVisibility";

const HOST_ID = "neptun-file-browser-launcher";

function mountLauncher(): void {
  if (document.getElementById(HOST_ID) || !document.body) return;

  const host = document.createElement("div");
  host.id = HOST_ID;
  host.style.position = "fixed";
  host.style.right = "24px";
  host.style.bottom = "24px";
  host.style.zIndex = "2147483647";

  const shadow = host.attachShadow({ mode: "closed" });
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", "Neptun fájlkezelő megnyitása");
  button.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.2l2 2H18.5A2.5 2.5 0 0 1 21 8.5v8A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5z" />
    </svg>
    <span>Fájlkezelő</span>`;

  const style = document.createElement("style");
  style.textContent = `
    button {
      display: inline-flex; align-items: center; gap: 9px;
      min-height: 44px; padding: 0 17px; border: 0; border-radius: 10px;
      background: #0866bd; color: #fff; box-shadow: 0 7px 22px rgba(8, 65, 122, .24);
      font: 600 14px/1 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      cursor: pointer; transition: transform .15s ease, background .15s ease, box-shadow .15s ease;
    }
    button:hover { background: #0759a5; transform: translateY(-1px); box-shadow: 0 9px 25px rgba(8, 65, 122, .3); }
    button:disabled { background: #64748b; cursor: default; transform: none; box-shadow: none; }
    button:focus-visible { outline: 3px solid #93c5fd; outline-offset: 3px; }
    svg { width: 19px; height: 19px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; }
    @media (max-width: 680px) { span { display: none; } button { width: 46px; padding: 0; justify-content: center; border-radius: 50%; } }
  `;

  button.addEventListener("click", () => {
    void sendRuntimeMessageSafely(
      () => chrome.runtime.sendMessage({ type: "OPEN_DASHBOARD" }),
      () => {
        button.disabled = true;
        button.textContent = "Frissítsd a Neptun oldalt";
        button.title = "A bővítmény frissült. Töltsd újra ezt a Neptun oldalt.";
      },
    );
  });
  shadow.append(style, button);
  document.body.appendChild(host);
}

function currentAccessToken(): string | null {
  try {
    return window.sessionStorage.getItem("access_token");
  } catch {
    return null;
  }
}

function syncLauncher(): void {
  if (!shouldShowLauncher(window.location.href, currentAccessToken())) {
    document.getElementById(HOST_ID)?.remove();
    return;
  }
  mountLauncher();
}

syncLauncher();
new MutationObserver(syncLauncher).observe(document.documentElement, { childList: true, subtree: true });
window.addEventListener("pageshow", syncLauncher);
window.addEventListener("popstate", syncLauncher);
window.addEventListener("hashchange", syncLauncher);

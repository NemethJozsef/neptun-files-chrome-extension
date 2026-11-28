async function i(t,n){try{return await t(),!0}catch{return n(),!1}}const d="https://neptun.gde.hu",u="/hallgato/",a="/hallgato/login";function l(t,n){if(!(n!=null&&n.trim()))return!1;try{const e=new URL(t),o=e.pathname.replace(/\/+$/,"");return e.origin===d&&o.startsWith(u)&&o!==a&&!o.startsWith(`${a}/`)}catch{return!1}}const s="neptun-file-browser-launcher";function c(){if(document.getElementById(s)||!document.body)return;const t=document.createElement("div");t.id=s,t.style.position="fixed",t.style.right="24px",t.style.bottom="24px",t.style.zIndex="2147483647";const n=t.attachShadow({mode:"closed"}),e=document.createElement("button");e.type="button",e.setAttribute("aria-label","Neptun fájlkezelő megnyitása"),e.innerHTML=`
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.2l2 2H18.5A2.5 2.5 0 0 1 21 8.5v8A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5z" />
    </svg>
    <span>Fájlkezelő</span>`;const o=document.createElement("style");o.textContent=`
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
  `,e.addEventListener("click",()=>{i(()=>chrome.runtime.sendMessage({type:"OPEN_DASHBOARD"}),()=>{e.disabled=!0,e.textContent="Frissítsd a Neptun oldalt",e.title="A bővítmény frissült. Töltsd újra ezt a Neptun oldalt."})}),n.append(o,e),document.body.appendChild(t)}function p(){try{return window.sessionStorage.getItem("access_token")}catch{return null}}function r(){var t;if(!l(window.location.href,p())){(t=document.getElementById(s))==null||t.remove();return}c()}r();new MutationObserver(r).observe(document.documentElement,{childList:!0,subtree:!0});window.addEventListener("pageshow",r);window.addEventListener("popstate",r);window.addEventListener("hashchange",r);

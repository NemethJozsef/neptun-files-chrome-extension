import { AlertTriangle, CheckCircle2, LoaderCircle } from "lucide-react";

interface StatusBarProps {
  state: "loading" | "ready" | "error";
  message: string;
  loadedAt?: string;
}

export function StatusBar({ state, message, loadedAt }: StatusBarProps) {
  const Icon = state === "loading" ? LoaderCircle : state === "error" ? AlertTriangle : CheckCircle2;
  const formatted = loadedAt
    ? new Intl.DateTimeFormat("hu-HU", { dateStyle: "medium", timeStyle: "short" }).format(new Date(loadedAt))
    : null;
  return (
    <footer className={`status-bar ${state}`}>
      <Icon className={state === "loading" ? "spinning" : ""} aria-hidden="true" />
      <span>{message}</span>
      {formatted && <time dateTime={loadedAt}>Utolsó frissítés: {formatted}</time>}
    </footer>
  );
}

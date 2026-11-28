import { FolderOpen, RefreshCw, Search } from "lucide-react";

interface HeaderProps {
  query: string;
  loading: boolean;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
}

export function Header({ query, loading, onQueryChange, onRefresh }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="brand" aria-label="Neptun fájlkezelő">
        <FolderOpen aria-hidden="true" />
        <span>Neptun fájlkezelő</span>
      </div>
      <label className="search-field">
        <Search aria-hidden="true" />
        <span className="sr-only">Keresés</span>
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Keresés fájlok és mappák között"
        />
      </label>
      <button
        className="primary-button"
        type="button"
        aria-label={loading ? "Dokumentumok betöltése" : "Frissítés"}
        onClick={onRefresh}
        disabled={loading}
      >
        <RefreshCw className={loading ? "spinning" : ""} aria-hidden="true" />
        <span>{loading ? "Betöltés…" : "Frissítés"}</span>
      </button>
    </header>
  );
}

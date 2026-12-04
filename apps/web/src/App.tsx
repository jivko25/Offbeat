import { OffbeatApiClient } from "@offbeat/api-client";
import type { YoutubeSearchItem } from "@offbeat/shared";
import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { useYoutubeDownload } from "./hooks/useYoutubeDownload";

const api = new OffbeatApiClient(
  import.meta.env.VITE_API_URL ?? "http://localhost:3001",
);

export function App() {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<YoutubeSearchItem[]>([]);
  const { download, job, downloadingId } = useYoutubeDownload();

  const search = useMutation({
    mutationFn: (q: string) => api.searchYoutube(q),
    onSuccess: setResults,
    onMutate: () => setResults([]),
  });

  const onSearch = (e?: FormEvent) => {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    search.mutate(q);
  };

  return (
    <>
      <div className="app-bg" aria-hidden />
      <div className="orb orb-a" aria-hidden />
      <div className="orb orb-b" aria-hidden />

      <main className="page">
        <header>
          <h1>{t("title")}</h1>
          <p className="subtitle">{t("subtitle")}</p>
        </header>

        <form className="search-row" onSubmit={onSearch}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("query")}
            aria-label={t("query")}
          />
          <button type="submit" className="primary" disabled={search.isPending || !query.trim()}>
            {search.isPending ? t("searching") : t("search")}
          </button>
        </form>

        <div className="toolbar">
          <button
            type="button"
            className="ghost"
            onClick={() => i18n.changeLanguage(i18n.language === "en" ? "bg" : "en")}
          >
            {t("lang")}
          </button>
        </div>

        {search.isError && <p className="error">{String(search.error)}</p>}

        {job && downloadingId && (
          <p className="progress glass">
            {t("progress", { status: job.status, progress: job.progress })}
          </p>
        )}

        <section className="results" aria-live="polite">
          {!search.isPending &&
            results.length === 0 &&
            query &&
            !search.isError &&
            search.isSuccess && (
            <p className="subtitle">{t("noResults")}</p>
          )}
          {results.map((item) => (
            <article key={item.videoId} className="result glass">
              {item.thumbnailUrl ? (
                <img src={item.thumbnailUrl} alt="" />
              ) : (
                <div className="thumb-ph" />
              )}
              <div>
                <h2>{item.title}</h2>
                <p>{item.channelTitle}</p>
              </div>
              <button
                type="button"
                className="primary"
                disabled={!!downloadingId}
                onClick={() => void download(item)}
              >
                {downloadingId === item.videoId ? "…" : t("download")}
              </button>
            </article>
          ))}
        </section>

        <p className="legal glass">{t("legal")}</p>
      </main>
    </>
  );
}
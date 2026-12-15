"use client";

import * as React from "react";
import {
  fetchProducts,
  fetchRecommendations,
  getApiBase,
  RecommendItem,
} from "./lib/api";
import { ResultCard, ResultCardSkeleton } from "./components/ResultCard";
import { Pager } from "./components/Pager";
import { DocsTab } from "./components/DocsTab";

const PAGE_SIZE = 12;
const EXAMPLES = [
  "outfit for beach summer",
  "warm jacket for winter hiking",
  "gift for a runner",
  "something to wear to a wedding as a guest",
  "comfortable shoes for standing all day",
];

const DEFAULT_API_BASE = getApiBase();

export default function Page() {
  const [tab, setTab] = React.useState<"search" | "docs">("search");
  const [query, setQuery] = React.useState("");
  const [k, setK] = React.useState(24);
  const [useLlm, setUseLlm] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [results, setResults] = React.useState<RecommendItem[]>([]);
  const [lastRequestId, setLastRequestId] = React.useState<string | null>(null);
  // null = browsing the catalog; string = showing results for that query
  const [searched, setSearched] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(1);
  const [browse, setBrowse] = React.useState<RecommendItem[]>([]);
  const [browseTotal, setBrowseTotal] = React.useState(0);

  React.useEffect(() => {
    if (searched !== null) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchProducts(page, PAGE_SIZE)
      .then((d) => {
        if (cancelled) return;
        setBrowse(d.items);
        setBrowseTotal(d.total);
      })
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : String(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [page, searched]);

  const runSearch = async (q: string) => {
    setError(null);
    setLoading(true);
    setLastRequestId(`ui-${Math.random().toString(16).slice(2)}-${Date.now()}`);
    try {
      const data = await fetchRecommendations({ query: q, k, use_llm: useLlm });
      setResults(data.results ?? []);
      setSearched(q);
      setPage(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearched(null);
    setResults([]);
    setQuery("");
    setPage(1);
  };
  
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) void runSearch(query.trim());
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Semantic Fashion Recommender
        </h1>
        
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">
            Browse the catalog, or describe what you need in your own words. Semantic search with optional LLM reranking.
          </p>
          
          <div className="w-full sm:w-auto">
            <span className="block w-full sm:inline-block truncate rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700">
              API: {DEFAULT_API_BASE}
            </span>
          </div>
        </div>
      </header>

      <nav className="flex gap-2 border-b border-slate-200">
        {([["search", "Search"], ["docs", "Documents"]] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === id
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "docs" ? (
        <DocsTab />
      ) : (
        <>
      
      <form
        onSubmit={onSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm"
      >
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-8">
            <label className="block text-sm font-medium text-slate-900">Query</label>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none ring-0 placeholder:text-slate-400 focus:border-slate-400"
              placeholder="e.g. I need an outfit to go to the beach this summer"
            />
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-900">Top K</label>
            <input
              type="number"
              min={1}
              max={50}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-slate-400"
            />
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-900">LLM rerank</label>
            <button
              type="button"
              onClick={() => setUseLlm((v) => !v)}
              role="switch"
              aria-checked={useLlm}
              className={`mt-2 flex w-full items-center justify-between rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 ${
                useLlm ? "border-indigo-600" : "border-slate-200"
              }`}
            >
              <span>{useLlm ? "On" : "Off"}</span>
              <span
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  useLlm ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow ring-1 ring-black/10 transition-transform ${
                    useLlm ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
        
        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-slate-500">
            {lastRequestId ? (
              <span className="block truncate">
                Request ID: <span className="font-mono">{lastRequestId}</span>
              </span>
            ) : (
              <span className="block">Tip: Open the API docs at /docs</span>
            )}
          </div>
          
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="w-full sm:w-auto rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm disabled:opacity-60"
          >
            {loading ? "Searching…" : "Search"}
          </button>
        </div>
        
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">Try:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              disabled={loading}
              onClick={() => {
                setQuery(ex);
                void runSearch(ex);
              }}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              {ex}
            </button>
          ))}
        </div>

        {error ? (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}
      </form>
      
      <section className="space-y-4">
        {(() => {
          const searching = searched !== null;
          const list = searching
            ? results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
            : browse;
          const total = searching ? results.length : browseTotal;
          const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
          return (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  {searching ? `Results for “${searched}”` : "Browse products"}
                </h2>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">
                    {total.toLocaleString()} items
                  </span>
                  {searching ? (
                    <button
                      type="button"
                      onClick={clearSearch}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs text-slate-800"
                    >
                      Clear search
                    </button>
                  ) : null}
                </div>
              </div>

              {loading && list.length === 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <ResultCardSkeleton key={i} />
                  ))}
                </div>
              ) : list.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                  No results. Try one of the example queries above.
                </div>
              ) : (
                <div
                  className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 transition-opacity ${
                    loading ? "opacity-50" : ""
                  }`}
                >
                  {list.map((item, i) => (
                    <ResultCard
                      key={item.id}
                      item={item}
                      rank={searching ? (page - 1) * PAGE_SIZE + i + 1 : undefined}
                    />
                  ))}
                </div>
              )}

              <Pager page={page} totalPages={totalPages} onChange={setPage} />
            </>
          );
        })()}
      </section>
      
        </>
      )}

      <footer className="pt-4 sm:pt-6 text-xs text-slate-500">
        Built for the Forward Deployed Engineer take-home: semantic recommendation microservice.
      </footer>
    </div>
  );
}
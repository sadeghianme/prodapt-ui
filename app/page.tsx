"use client";

import * as React from "react";
import { fetchProducts, fetchRecommendations, RecommendItem } from "./lib/api";
import { ResultCard, ResultCardSkeleton } from "./components/ResultCard";
import { Pager } from "./components/Pager";
import { saveRecent } from "./components/SuggestInput";
import { ChatSearchBox, Filters, filterLabel } from "./components/ChatSearchBox";
import { DocsTab } from "./components/DocsTab";

const PAGE_SIZE = 12;
// The API accepts at most this many earlier queries.
const HISTORY_LIMIT = 5;
const EXAMPLES = [
  "outfit for beach summer",
  "warm jacket for winter hiking",
  "gift for a runner",
  "something to wear to a wedding as a guest",
  "comfortable shoes for standing all day",
];
const FOLLOW_UPS = ["for women", "for men", "in black", "something more casual"];
const GRID = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";

type Turn = {
  id: number;
  query: string;
  searchQuery?: string | null;
  filters: string;
  results: RecommendItem[];
};

/** Rotating status line. The stages are timed, not reported by the API. */
function Thinking({ followUp, useLlm }: { followUp: boolean; useLlm: boolean }) {
  const stages = [
    ...(followUp ? ["Reading the conversation…"] : []),
    "Searching the catalog by meaning…",
    ...(useLlm ? ["Ranking the best matches with AI…"] : []),
  ];
  const [i, setI] = React.useState(0);

  React.useEffect(() => {
    const t = setInterval(() => setI((v) => v + 1), 1500);
    return () => clearInterval(t);
  }, []);

  return (
    <p role="status" className="thinking-text text-sm font-medium">
      ✦ {stages[Math.min(i, stages.length - 1)]}
    </p>
  );
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[85%] rounded-3xl bg-slate-900 px-4 py-2.5 text-sm text-white">{text}</p>
    </div>
  );
}

/** One exchange: the latest shows a paged grid, earlier ones a compact strip. */
function TurnView({ turn, latest }: { turn: Turn; latest: boolean }) {
  const [page, setPage] = React.useState(1);
  const totalPages = Math.max(1, Math.ceil(turn.results.length / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <UserBubble text={turn.query} />
      <p className="text-sm text-slate-600">
        ✦ {turn.results.length ? `${turn.results.length} matches` : "No matches"}
        {turn.searchQuery && turn.searchQuery !== turn.query ? (
          <>
            {" "}
            for <span className="font-medium text-slate-900">“{turn.searchQuery}”</span>
          </>
        ) : null}
        {turn.filters ? <span className="text-slate-500"> · {turn.filters}</span> : null}
      </p>

      {latest ? (
        <>
          <div className={GRID}>
            {turn.results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((item, i) => (
              <ResultCard key={item.id} item={item} rank={(page - 1) * PAGE_SIZE + i + 1} />
            ))}
          </div>
          <Pager page={page} totalPages={totalPages} onChange={setPage} />
        </>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {turn.results.slice(0, 8).map((item) => (
            <div key={item.id} className="w-44 shrink-0">
              <ResultCard item={item} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Page() {
  const [tab, setTab] = React.useState<"search" | "docs">("search");
  const [query, setQuery] = React.useState("");
  const [k, setK] = React.useState(24);
  const [useLlm, setUseLlm] = React.useState(false);
  const [filters, setFilters] = React.useState<Filters>({ minRating: null, maxPrice: null });
  const [turns, setTurns] = React.useState<Turn[]>([]);
  const [pending, setPending] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const [page, setPage] = React.useState(1);
  const [browse, setBrowse] = React.useState<RecommendItem[]>([]);
  const [browseTotal, setBrowseTotal] = React.useState(0);
  const [browseError, setBrowseError] = React.useState<string | null>(null);

  // Bumped by "New chat" so a late response from the old chat is ignored.
  const chatRef = React.useRef(0);
  const latestRef = React.useRef<HTMLDivElement>(null);
  const loading = pending !== null;
  const chatting = turns.length > 0 || loading;

  React.useEffect(() => {
    let cancelled = false;
    setBrowseError(null);
    fetchProducts(page, PAGE_SIZE)
      .then((d) => {
        if (cancelled) return;
        setBrowse(d.items);
        setBrowseTotal(d.total);
      })
      .catch((err) => !cancelled && setBrowseError(err instanceof Error ? err.message : String(err)));
    return () => {
      cancelled = true;
    };
  }, [page]);

  // Bring the newest message to the top of the screen.
  React.useEffect(() => {
    if (chatting) latestRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [turns.length, loading, chatting]);

  const runSearch = async (q: string) => {
    const chat = chatRef.current;
    const history = turns.slice(-HISTORY_LIMIT).map((t) => t.query);
    saveRecent(q);
    setError(null);
    setPending(q);
    setQuery("");
    try {
      const data = await fetchRecommendations({
        query: q,
        k,
        use_llm: useLlm,
        history,
        min_rating: filters.minRating,
        max_price: filters.maxPrice,
      });
      if (chat !== chatRef.current) return;
      setTurns((prev) => [
        ...prev,
        {
          id: Date.now(),
          query: q,
          searchQuery: data.search_query,
          filters: filterLabel(filters),
          results: data.results ?? [],
        },
      ]);
    } catch (err) {
      if (chat !== chatRef.current) return;
      setError(err instanceof Error ? err.message : String(err));
      setQuery(q);
    } finally {
      if (chat === chatRef.current) setPending(null);
    }
  };

  const newChat = () => {
    chatRef.current += 1;
    setTurns([]);
    setPending(null);
    setError(null);
    setQuery("");
  };

  const boxProps = {
    value: query,
    onChange: setQuery,
    onSubmit: (q: string) => void runSearch(q),
    loading,
    k,
    onK: setK,
    useLlm,
    onUseLlm: setUseLlm,
    filters,
    onFilters: setFilters,
  };

  const errorBox = error ? (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {error}
    </div>
  ) : null;

  return (
    <div className="space-y-8">
      <header className="sticky top-0 z-30 -mx-4 flex items-center justify-between gap-3 bg-slate-50/95 px-4 py-2 backdrop-blur">
        <span className="truncate text-sm font-semibold text-slate-900">✦ Fashion Recommender</span>
        <div className="flex items-center gap-2">
          {tab === "search" && chatting ? (
            <button
              type="button"
              onClick={newChat}
              className="shrink-0 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 hover:bg-slate-100"
            >
              + New chat
            </button>
          ) : null}
          <nav className="flex gap-1 rounded-full bg-slate-100 p-1">
            {([["search", "Search"], ["docs", "Documents"]] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                aria-current={tab === id ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                  tab === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {tab === "docs" ? (
        <DocsTab />
      ) : chatting ? (
        <>
          <div className="min-h-[55vh] space-y-10">
            {turns.map((turn, i) => {
              const latest = !loading && i === turns.length - 1;
              return (
                <div key={turn.id} ref={latest ? latestRef : undefined} className="scroll-mt-16">
                  <TurnView turn={turn} latest={latest} />
                </div>
              );
            })}
            {pending !== null ? (
              <div ref={latestRef} className="scroll-mt-16 space-y-4">
                <UserBubble text={pending} />
                <Thinking followUp={turns.length > 0} useLlm={useLlm} />
                <div className={GRID}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <ResultCardSkeleton key={i} />
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="sticky bottom-3 z-30 mx-auto max-w-3xl space-y-2">
            {errorBox}
            {!loading ? (
              <div className="flex gap-2 overflow-x-auto sm:justify-center">
                {FOLLOW_UPS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => void runSearch(f)}
                    className="shrink-0 rounded-full border border-slate-200 bg-white/95 px-3 py-1 text-xs text-slate-700 shadow-sm hover:bg-slate-100"
                  >
                    {f}
                  </button>
                ))}
              </div>
            ) : null}
            <ChatSearchBox {...boxProps} followUp />
          </div>
        </>
      ) : (
        <>
          <section className="mx-auto flex min-h-[55vh] max-w-3xl flex-col justify-center gap-6 text-center">
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                What are you shopping for?
              </h1>
              <p className="text-sm text-slate-500">
                Describe it in your own words, then refine it with follow-ups.
              </p>
            </div>

            <div className="relative z-20">
              <ChatSearchBox {...boxProps} />
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => void runSearch(ex)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
                >
                  {ex}
                </button>
              ))}
            </div>
            {errorBox}
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Or browse the catalog</h2>
              <span className="text-xs text-slate-500">{browseTotal.toLocaleString()} items</span>
            </div>
            {browseError ? (
              <p className="text-sm text-red-700">{browseError}</p>
            ) : (
              <div className={GRID}>
                {browse.length === 0
                  ? Array.from({ length: 6 }).map((_, i) => <ResultCardSkeleton key={i} />)
                  : browse.map((item) => <ResultCard key={item.id} item={item} />)}
              </div>
            )}
            <Pager page={page} totalPages={Math.max(1, Math.ceil(browseTotal / PAGE_SIZE))} onChange={setPage} />
          </section>
        </>
      )}

      <footer className="pt-4 text-center text-xs text-slate-500">
        Built for the Forward Deployed Engineer take-home: semantic recommendation microservice.
      </footer>
    </div>
  );
}

import * as React from "react";
import { SuggestInput } from "./SuggestInput";

const TOP_K = [12, 24, 48];
const PRICES = [25, 50, 100];

export type Filters = { minRating: number | null; maxPrice: number | null };

export function filterLabel(f: Filters) {
  return [f.minRating ? `${f.minRating}★+` : null, f.maxPrice ? `under $${f.maxPrice}` : null]
    .filter(Boolean)
    .join(" · ");
}

export function ChatSearchBox({
  value,
  onChange,
  onSubmit,
  loading,
  k,
  onK,
  useLlm,
  onUseLlm,
  filters,
  onFilters,
  followUp = false,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: (q: string) => void;
  loading: boolean;
  k: number;
  onK: (k: number) => void;
  useLlm: boolean;
  onUseLlm: (v: boolean) => void;
  filters: Filters;
  onFilters: (f: Filters) => void;
  followUp?: boolean;
}) {
  const submit = (q: string) => {
    if (!loading && q.trim()) onSubmit(q.trim());
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(value);
      }}
      className={`thinking-ring ${loading ? "is-thinking" : ""}`}
    >
      <div className="relative rounded-[26px] bg-white p-2">
        <div className="flex items-center gap-2">
          <SuggestInput
            value={value}
            onChange={onChange}
            onPick={submit}
            openUp={followUp}
            suggest={!followUp}
            placeholder={
              followUp ? "Ask a follow-up, e.g. “in black”" : "What are you looking for?"
            }
          />
          <button
            type="submit"
            aria-label="Search"
            disabled={loading || !value.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-lg text-white transition disabled:bg-slate-200 disabled:text-slate-400"
          >
            ↑
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 px-2 pb-1 pt-1 text-xs">
          <button
            type="button"
            role="switch"
            aria-checked={useLlm}
            onClick={() => onUseLlm(!useLlm)}
            title="Re-rank the top results with an LLM and explain why they match (slower)"
            className={`rounded-full border px-3 py-1.5 font-medium transition ${
              useLlm
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            ✦ AI rerank {useLlm ? "on" : "off"}
          </button>

          <button
            type="button"
            aria-pressed={filters.minRating !== null}
            onClick={() => onFilters({ ...filters, minRating: filters.minRating ? null : 4 })}
            title="Only products rated 4 stars or more, with at least 10 reviews"
            className={`rounded-full border px-3 py-1.5 font-medium transition ${
              filters.minRating
                ? "border-amber-500 bg-amber-50 text-amber-800"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            ★ 4+
          </button>

          <select
            aria-label="Maximum price"
            value={filters.maxPrice ?? ""}
            onChange={(e) =>
              onFilters({ ...filters, maxPrice: e.target.value ? Number(e.target.value) : null })
            }
            title="Only about 11% of products have a price, so this narrows results a lot"
            className={`rounded-full border bg-white px-3 py-1.5 font-medium outline-none ${
              filters.maxPrice
                ? "border-emerald-500 text-emerald-800"
                : "border-slate-200 text-slate-600"
            }`}
          >
            <option value="">Any price</option>
            {PRICES.map((p) => (
              <option key={p} value={p}>
                Under ${p}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Number of results"
            className="flex items-center gap-1 rounded-full border border-slate-200 p-0.5"
          >
            <span className="pl-2 text-slate-400">Results</span>
            {TOP_K.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={k === n}
                onClick={() => onK(n)}
                className={`rounded-full px-2.5 py-1 ${
                  k === n ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}

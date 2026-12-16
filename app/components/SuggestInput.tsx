"use client";

import * as React from "react";

const SUGGESTIONS = [
  "outfit for beach summer",
  "warm jacket for winter hiking",
  "gift for a runner",
  "something to wear to a wedding as a guest",
  "comfortable shoes for standing all day",
  "casual outfit for a first date",
  "waterproof jacket for rainy days",
  "formal dress for a job interview",
  "cozy sweater for cold weather",
  "lightweight dress for a summer party",
  "workout clothes for the gym",
  "yoga pants and tops",
  "swimsuit for a pool vacation",
  "sun hat for the beach",
  "sandals for walking on the beach",
  "men's suit for a business meeting",
  "boots for winter snow",
  "t-shirt for hot weather",
  "leggings for running in the cold",
  "backpack for hiking",
  "gift for mom",
  "gift for dad",
  "kids clothes for school",
  "warm socks for winter",
  "bridesmaid dress",
  "outfit for a music festival",
  "work shoes for nurses",
  "pajamas for a comfortable night",
  "raincoat for traveling",
  "stylish sunglasses",
];

const RECENT_KEY = "semantic-recent-searches";

function readRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function saveRecent(q: string) {
  try {
    const next = [q, ...readRecent().filter((x) => x !== q)].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: ignore */
  }
}

function match(query: string): string[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const scored = SUGGESTIONS.map((s) => {
    const lower = s.toLowerCase();
    if (!words.every((w) => lower.includes(w))) return null;
    // prefer suggestions where the first typed word starts a word
    const starts = lower.split(" ").some((t) => t.startsWith(words[0])) ? 0 : 1;
    return { s, starts };
  }).filter((x): x is { s: string; starts: number } => x !== null);
  return scored.sort((a, b) => a.starts - b.starts).map((x) => x.s);
}

export function SuggestInput({
  value,
  onChange,
  onPick,
  placeholder,
  openUp = false,
  suggest = true,
}: {
  value: string;
  onChange: (v: string) => void;
  onPick: (q: string) => void;
  placeholder?: string;
  openUp?: boolean;
  suggest?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const [recent, setRecent] = React.useState<string[]>([]);

  const typed = value.trim();
  const items = React.useMemo(() => {
    if (!typed) {
      const rec = recent.map((s) => ({ s, recent: true }));
      const rest = SUGGESTIONS.filter((s) => !recent.includes(s))
        .slice(0, Math.max(0, 6 - rec.length))
        .map((s) => ({ s, recent: false }));
      return [...rec, ...rest];
    }
    return match(typed)
      .filter((s) => s.toLowerCase() !== typed.toLowerCase())
      .slice(0, 6)
      .map((s) => ({ s, recent: false }));
  }, [typed, recent]);

  const choose = (q: string) => {
    setOpen(false);
    setActive(-1);
    onChange(q);
    onPick(q);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (items.length ? (a + 1) % items.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (items.length ? (a <= 0 ? items.length - 1 : a - 1) : -1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    } else if (e.key === "Enter" && open && active >= 0 && items[active]) {
      e.preventDefault();
      choose(items[active].s);
    } else if (e.key === "Enter") {
      setOpen(false);
    }
  };

  const show = suggest && open && items.length > 0;

  return (
    <div className="relative min-w-0 flex-1">
      <input
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => {
          setRecent(readRecent());
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-label="Search products"
        maxLength={300}
        aria-expanded={show}
        aria-autocomplete="list"
        autoComplete="off"
        className="w-full bg-transparent px-4 py-3 text-base outline-none placeholder:text-slate-400"
        placeholder={placeholder}
      />
      {show ? (
        <ul
          role="listbox"
          className={`absolute z-40 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white py-1 text-left shadow-lg ${
            openUp ? "bottom-full mb-3" : "top-full mt-3"
          }`}
        >
          {!typed ? (
            <li className="px-4 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wide text-slate-400">
              {recent.length ? "Recent & popular" : "Popular searches"}
            </li>
          ) : null}
          {items.map((it, i) => (
            <li
              key={it.s}
              role="option"
              aria-selected={i === active}
              // mousedown (not click) so the input's blur doesn't close the list first
              onMouseDown={(e) => {
                e.preventDefault();
                choose(it.s);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-2 px-4 py-2 text-sm ${
                i === active ? "bg-slate-100 text-slate-900" : "text-slate-700"
              }`}
            >
              <span className="text-slate-400">{it.recent ? "↺" : "⌕"}</span>
              <span className="truncate">{it.s}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

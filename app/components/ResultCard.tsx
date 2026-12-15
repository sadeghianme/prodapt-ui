import type { RecommendItem } from "../lib/api";

function formatPrice(v: number | null | undefined) {
  if (v == null || Number.isNaN(v)) return null;
  return `$${v.toFixed(2)}`;
}

function Stars({ rating }: { rating: number }) {
  const full = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span aria-label={`${rating} out of 5`} className="text-amber-500">
      {"★".repeat(full)}
      <span className="text-slate-300">{"★".repeat(5 - full)}</span>
    </span>
  );
}

export function ResultCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="aspect-square bg-slate-100" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-5/6 rounded bg-slate-100" />
        <div className="h-4 w-2/3 rounded bg-slate-100" />
        <div className="h-3 w-1/3 rounded bg-slate-100" />
      </div>
    </div>
  );
}

export function ResultCard({ item, rank }: { item: RecommendItem; rank?: number }) {
  const price = formatPrice(item.price);
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.title ?? "product"}
            className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
            No image
          </div>
        )}
        {rank != null ? (
          <span className="absolute left-3 top-3 rounded-full bg-slate-900 px-2.5 py-1 text-xs font-medium text-white shadow">
            #{rank}
          </span>
        ) : null}
        {item.distance != null ? (
          <span
            title="Vector distance (lower = closer match)"
            className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-700 shadow"
          >
            {Math.max(0, Math.round((1 - item.distance) * 100))}% match
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900">
          {item.title ?? "Untitled"}
        </h3>

        <div className="flex items-center justify-between gap-2">
          <span className="text-base font-semibold text-slate-900">
            {price ?? <span className="text-sm font-normal text-slate-400">Price n/a</span>}
          </span>
          {item.average_rating != null ? (
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <Stars rating={item.average_rating} />
              <span>
                {item.average_rating} ({(item.rating_number ?? 0).toLocaleString()})
              </span>
            </span>
          ) : null}
        </div>

        {item.store ? <p className="truncate text-xs text-slate-500">{item.store}</p> : null}

        {item.reason ? (
          <p className="mt-1 rounded-xl bg-indigo-50 px-3 py-2 text-xs leading-relaxed text-indigo-900">
            <span className="font-semibold">Why it matches: </span>
            {item.reason}
          </p>
        ) : null}
      </div>
    </article>
  );
}

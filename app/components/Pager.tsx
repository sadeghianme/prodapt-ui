export function Pager({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  const btn =
    "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 disabled:opacity-40";
  return (
    <div className="flex items-center justify-center gap-3 pt-2">
      <button className={btn} disabled={page <= 1} onClick={() => onChange(1)}>
        «
      </button>
      <button className={btn} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Prev
      </button>
      <span className="text-sm text-slate-600">
        Page {page} of {totalPages}
      </span>
      <button
        className={btn}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
      <button
        className={btn}
        disabled={page >= totalPages}
        onClick={() => onChange(totalPages)}
      >
        »
      </button>
    </div>
  );
}

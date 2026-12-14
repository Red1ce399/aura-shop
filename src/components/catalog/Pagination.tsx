// Постраничная навигация ссылками (работает и без JavaScript)
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ page, pages, basePath, params, labels }: { page: number; pages: number; basePath: string; params: Record<string, string | string[] | undefined>; labels: { prev: string; next: string } }) {
  if (pages <= 1) return null;
  const href = (n: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (typeof v === "string" && k !== "page") sp.set(k, v);
    if (n > 1) sp.set("page", String(n));
    const q = sp.toString();
    return q ? `${basePath}?${q}` : basePath;
  };
  // Номера: первая, последняя и соседние с текущей; пропуски — «…»
  const nums = [...new Set([1, pages, page - 1, page, page + 1])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const cell = "grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm transition";

  return (
    <nav className="mt-12 flex flex-wrap items-center justify-center gap-1.5" aria-label="pagination">
      {page > 1 && <Link href={href(page - 1)} className={`${cell} border border-line hover:border-ink`} aria-label={labels.prev}><ChevronLeft size={16} /></Link>}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
          <Link href={href(n)} aria-current={n === page ? "page" : undefined} className={`${cell} ${n === page ? "bg-ink text-white" : "border border-line hover:border-ink"}`}>{n}</Link>
        </span>
      ))}
      {page < pages && <Link href={href(page + 1)} className={`${cell} border border-line hover:border-ink`} aria-label={labels.next}><ChevronRight size={16} /></Link>}
    </nav>
  );
}

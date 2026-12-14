"use client";
// Выбор сортировки и количества товаров на странице
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ options, perPageLabel, sortLabel, perPageOptions }: { options: { value: string; label: string }[]; sortLabel: string; perPageLabel: string; perPageOptions: number[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  function set(key: string, value: string) {
    const params = new URLSearchParams(sp.toString());
    params.set(key, value);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <label className="flex items-center gap-2">
        <span className="text-muted">{sortLabel}:</span>
        <select value={sp.get("sort") ?? "popular"} onChange={(e) => set("sort", e.target.value)} className="rounded-full border border-line bg-paper px-3 py-2 outline-none focus:border-ink">
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
      <label className="hidden items-center gap-2 sm:flex">
        <span className="text-muted">{perPageLabel}:</span>
        <select value={sp.get("per") ?? "24"} onChange={(e) => set("per", e.target.value)} className="rounded-full border border-line bg-paper px-3 py-2 outline-none focus:border-ink">
          {perPageOptions.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
    </div>
  );
}

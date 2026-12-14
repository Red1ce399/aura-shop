"use client";
// Панель фильтров каталога. Состояние хранится в адресе (?brand=…&min=…),
// поэтому выдачей можно поделиться ссылкой, а «Назад» в браузере работает.
import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import type { Facet, Facets } from "@/lib/products";

type Labels = {
  filters: string; price: string; from: string; to: string; brand: string; color: string; finish: string; country: string;
  inStock: string; onlySale: string; onlyNew: string; apply: string; reset: string; close: string;
};

export function FilterPanel({ facets, labels, hideBrand = false }: { facets: Facets; labels: Labels; hideBrand?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [min, setMin] = useState(sp.get("min") ?? "");
  const [max, setMax] = useState(sp.get("max") ?? "");

  // Обновляет параметры адреса и сбрасывает страницу на первую
  function update(mutate: (p: URLSearchParams) => void) {
    const params = new URLSearchParams(sp.toString());
    mutate(params);
    params.delete("page");
    startTransition(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  const selected = (key: string) => (sp.get(key) ?? "").split(",").filter(Boolean);
  function toggleValue(key: string, value: string) {
    update((p) => {
      const cur = new Set(selected(key));
      if (cur.has(value)) cur.delete(value); else cur.add(value);
      if (cur.size) p.set(key, [...cur].join(",")); else p.delete(key);
    });
  }
  const toggleFlag = (key: string) => update((p) => (p.get(key) === "1" ? p.delete(key) : p.set(key, "1")));
  const applyPrice = () => update((p) => {
    if (min) p.set("min", min); else p.delete("min");
    if (max) p.set("max", max); else p.delete("max");
  });
  const resetAll = () => { setMin(""); setMax(""); update((p) => ["brand", "color", "finish", "country", "min", "max", "stock", "sale", "new"].forEach((k) => p.delete(k))); };

  const activeCount = ["brand", "color", "finish", "country"].reduce((n, k) => n + selected(k).length, 0) + ["min", "max", "stock", "sale", "new"].filter((k) => sp.get(k)).length;

  const group = (title: string, key: string, items: Facet[]) =>
    items.length > 0 && (
      <fieldset className="border-t border-line py-5">
        <legend className="mb-3 text-sm font-semibold">{title}</legend>
        <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
          {items.map((f) => (
            <li key={f.value}>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input type="checkbox" checked={selected(key).includes(f.value)} onChange={() => toggleValue(key, f.value)} className="h-4 w-4 accent-clay" />
                <span className="flex-1">{f.label}</span>
                <span className="text-xs text-muted">{f.count}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
    );

  const flag = (key: string, label: string) => (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5 text-sm">
      {label}
      <input type="checkbox" checked={sp.get(key) === "1"} onChange={() => toggleFlag(key)} className="peer sr-only" />
      <span className="relative h-5 w-9 rounded-full bg-line transition after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:bg-clay peer-checked:after:translate-x-4" />
    </label>
  );

  const content = (
    <div className={pending ? "pointer-events-none opacity-60 transition" : "transition"}>
      <div className="space-y-1 pb-4">
        {flag("stock", labels.inStock)}
        {flag("sale", labels.onlySale)}
        {flag("new", labels.onlyNew)}
      </div>
      <fieldset className="border-t border-line py-5">
        <legend className="mb-3 text-sm font-semibold">{labels.price}</legend>
        <div className="flex gap-2">
          <input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} placeholder={`${labels.from} ${facets.priceMin}`} className="field py-2" />
          <input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} placeholder={`${labels.to} ${facets.priceMax}`} className="field py-2" />
        </div>
        <button onClick={applyPrice} className="btn-secondary mt-3 w-full py-2">{labels.apply}</button>
      </fieldset>
      {!hideBrand && group(labels.brand, "brand", facets.brands)}
      {group(labels.finish, "finish", facets.finishes)}
      {group(labels.color, "color", facets.colors)}
      {group(labels.country, "country", facets.countries)}
      {activeCount > 0 && <button onClick={resetAll} className="mt-2 text-sm font-semibold text-clay hover:underline">{labels.reset} ({activeCount})</button>}
    </div>
  );

  return (
    <>
      {/* Кнопка для телефона */}
      <button onClick={() => setMobileOpen(true)} className="btn-secondary lg:hidden">
        <SlidersHorizontal size={16} /> {labels.filters}{activeCount > 0 && ` · ${activeCount}`}
      </button>
      {/* Компьютер — боковая колонка */}
      <aside className="hidden lg:block">{content}</aside>
      {/* Телефон — шторка */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-ink/40 lg:hidden" onClick={() => setMobileOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="absolute inset-y-0 right-0 w-[88vw] max-w-sm overflow-y-auto bg-paper p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-2xl">{labels.filters}</span>
              <button onClick={() => setMobileOpen(false)} aria-label={labels.close}><X size={22} /></button>
            </div>
            {content}
          </div>
        </div>
      )}
    </>
  );
}

"use client";
// Массовая смена цен: сначала предпросмотр, затем применение с подтверждением
import { startTransition, useActionState, useState } from "react";
import { bulkPriceAction } from "@/lib/actions/admin/catalog";
import { FormMessage } from "@/components/admin/AdminForm";

type Opt = { id: string; label: string };
const fmt = (n: number) => new Intl.NumberFormat("ru-RU").format(n);

export function BulkPriceForm({ categories, brands }: { categories: Opt[]; brands: Opt[] }) {
  const [state, dispatch, pending] = useActionState(bulkPriceAction, null);
  const [scope, setScope] = useState("category");
  // Применить можно только после предпросмотра тех же условий
  const [previewKey, setPreviewKey] = useState<string | null>(null);

  const keyOf = (fd: FormData) => ["scope", "categoryId", "brandId", "percent", "round"].map((k) => fd.get(k)).join("|");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const fd = new FormData(e.currentTarget, submitter);
    const mode = fd.get("mode");
    if (mode === "apply") {
      if (!state?.preview || previewKey !== keyOf(fd)) return;
      if (!window.confirm(`Изменить ${state.preview.count} цен? Действие попадёт в журнал, но отменить его одной кнопкой нельзя.`)) return;
      setPreviewKey(null);
    } else {
      setPreviewKey(keyOf(fd));
    }
    startTransition(() => dispatch(fd));
  }

  const canApply = !!state?.preview && !!previewKey && !pending;

  return (
    <form onSubmit={submit} onChange={() => setPreviewKey(null)} className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Какие товары</legend>
        <div className="flex flex-wrap gap-4 text-sm">
          {[["category", "Категория (с подкатегориями)"], ["brand", "Бренд"], ["all", "Весь каталог"]].map(([v, l]) => (
            <label key={v} className="flex items-center gap-2"><input type="radio" name="scope" value={v} checked={scope === v} onChange={() => setScope(v)} /> {l}</label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-3">
        {scope === "category" && (
          <label className="block text-sm sm:col-span-3">
            <span className="mb-1 block font-medium">Категория</span>
            <select name="categoryId" className="field" required>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
        )}
        {scope === "brand" && (
          <label className="block text-sm sm:col-span-3">
            <span className="mb-1 block font-medium">Бренд</span>
            <select name="brandId" className="field" required>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
          </label>
        )}
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Изменение, %</span>
          <input name="percent" type="number" step="0.1" min={-90} max={300} required placeholder="5 или −10" className="field" />
          <span className="mt-1 block text-xs text-muted">Плюс — повышение, минус — снижение</span>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Округление</span>
          <select name="round" defaultValue="100" className="field">
            <option value="1">Без округления</option>
            <option value="100">До 100 сум</option>
            <option value="1000">До 1 000 сум</option>
          </select>
        </label>
      </div>

      <p className="text-xs text-muted">Архивные товары не затрагиваются. Изменяется базовая цена; акции и промокоды продолжают считаться от неё. Ручная «старая цена» сбрасывается, если стала не больше новой.</p>

      <div className="flex flex-wrap items-center gap-3">
        <button name="mode" value="preview" className="btn-secondary" disabled={pending}>Показать изменения</button>
        <button name="mode" value="apply" className="btn-primary" disabled={!canApply}>Применить</button>
        <FormMessage state={state?.preview ? null : state} />
      </div>

      {state?.preview && (
        <div className="rounded-soft border border-line">
          <p className="border-b border-line px-4 py-3 text-sm">Будет изменено цен: <b>{state.preview.count}</b>{state.preview.count > state.preview.rows.length ? ` (показаны первые ${state.preview.rows.length})` : ""}</p>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-line">
              {state.preview.rows.map((r) => (
                <tr key={r.label}>
                  <td className="px-4 py-2">{r.label}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-muted">{fmt(r.oldPrice)}</td>
                  <td className="px-4 py-2 text-right font-medium tabular-nums">→ {fmt(r.newPrice)} сум</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </form>
  );
}

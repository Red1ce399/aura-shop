"use client";
// Поле промокода в корзине
import { useState, useTransition } from "react";
import { Tag, X } from "lucide-react";
import { applyPromoAction, removePromoAction } from "@/lib/actions/cart";

type Props = {
  lang: string;
  applied: { code: string; name: string } | null;
  pendingCode: string | null; // код сохранён, но сейчас не действует
  pendingError: string | null;
  labels: { promo: string; promoApply: string; promoRemove: string; promoApplied: string };
};

export function PromoForm({ lang, applied, pendingCode, pendingError, labels }: Props) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const apply = () =>
    start(async () => {
      const res = await applyPromoAction(code, lang);
      setError(res.ok ? null : res.message ?? null);
      if (res.ok) setCode("");
    });
  const remove = () => start(async () => { await removePromoAction(); setError(null); });

  // Код применён или сохранён, но не действует — показываем его с кнопкой «Убрать»
  const shown = applied?.code ?? pendingCode;
  if (shown) {
    return (
      <div className={`rounded-xl border p-3 text-sm ${applied ? "border-olive/40 bg-olive-pale" : "border-clay/40 bg-clay/10"}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-semibold"><Tag size={15} /> {shown}</span>
          <button type="button" onClick={remove} disabled={pending} className="flex items-center gap-1 text-xs text-muted hover:text-ink"><X size={13} /> {labels.promoRemove}</button>
        </div>
        <p className={`mt-1 ${applied ? "text-olive-dark" : "text-clay-dark"}`}>{applied ? `${labels.promoApplied}: ${applied.name}` : pendingError}</p>
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); if (code.trim()) apply(); }} className="flex gap-2">
        <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder={labels.promo} maxLength={40} className="field min-w-0 flex-1 py-2.5 uppercase" aria-label={labels.promo} />
        <button disabled={pending || !code.trim()} className="btn-secondary shrink-0 px-4 py-2.5 text-sm">{labels.promoApply}</button>
      </form>
      {error && <p className="mt-2 text-sm text-clay-dark">{error}</p>}
    </div>
  );
}

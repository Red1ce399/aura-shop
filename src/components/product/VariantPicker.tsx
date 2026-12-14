"use client";
// Блок покупки в карточке товара: выбор фасовки, количество, цена выбранного варианта.
import { useState, useTransition } from "react";
import Link from "next/link";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { addToCartAction } from "@/lib/actions/cart";
import { OneClickDialog, type OneClickLabels } from "./OneClickDialog";

export type VariantOption = {
  id: string;
  label: string;
  stock: number;
  final: number;
  base: number;
  percent: number;
  finalText: string; // уже отформатированные на сервере строки
  baseText: string;
  perUnitText: string | null;
};

type Labels = {
  packing: string; quantity: string; addToCart: string; inStock: string; fewLeft: string; outOfStock: string;
  added: string; goToCart: string; stockLimit: string; tintColor: string;
};

type Props = {
  lang: string; productName: string; isTintable: boolean;
  variants: VariantOption[]; defaultId: string; labels: Labels; oneClick: OneClickLabels;
};

export function VariantPicker({ lang, productName, isTintable, variants, defaultId, labels, oneClick }: Props) {
  const [selectedId, setSelectedId] = useState(defaultId);
  const [qty, setQty] = useState(1);
  const [tint, setTint] = useState("");
  const [pending, start] = useTransition();
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const v = variants.find((x) => x.id === selectedId) ?? variants[0];
  const max = Math.max(1, v.stock);

  const add = () =>
    start(async () => {
      const res = await addToCartAction(v.id, qty, isTintable ? tint : undefined);
      if (!res.ok) setNotice({ ok: false, text: labels.outOfStock });
      else if (res.limited) setNotice({ ok: true, text: labels.stockLimit.replace("{n}", String(res.limited)) });
      else setNotice({ ok: true, text: labels.added });
    });

  return (
    <div>
      <p className="mb-3 text-sm font-semibold">{labels.packing}</p>
      <div className="flex flex-wrap gap-2">
        {variants.map((x) => (
          <button
            key={x.id} type="button" onClick={() => { setSelectedId(x.id); setQty(1); setNotice(null); }}
            className={`rounded-xl border px-4 py-2.5 text-sm transition ${x.id === v.id ? "border-ink bg-ink text-white" : "border-line bg-paper hover:border-ink"} ${x.stock === 0 ? "opacity-50" : ""}`}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-1">
        <strong className={`text-4xl font-semibold ${v.percent ? "text-clay-dark" : ""}`}>{v.finalText}</strong>
        {v.percent > 0 && <><del className="text-lg text-muted">{v.baseText}</del><span className="rounded-full bg-clay px-2.5 py-1 text-xs font-semibold text-white">−{v.percent}%</span></>}
      </div>
      {v.perUnitText && <p className="mt-1 text-sm text-muted">{v.perUnitText}</p>}
      <p className={`mt-3 text-sm font-medium ${v.stock === 0 ? "text-muted" : v.stock < 5 ? "text-clay-dark" : "text-olive-dark"}`}>
        ● {v.stock === 0 ? labels.outOfStock : v.stock < 5 ? labels.fewLeft : labels.inStock}
      </p>

      {isTintable && (
        <label className="mt-6 block">
          <span className="mb-1.5 block text-sm font-semibold">{labels.tintColor}</span>
          <input value={tint} onChange={(e) => setTint(e.target.value)} maxLength={40} placeholder="NCS S 1002-Y50R / RAL 9010" className="field" />
        </label>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="flex items-center rounded-full border border-line bg-paper" aria-label={labels.quantity}>
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-12 w-12 place-items-center" aria-label="−"><Minus size={16} /></button>
          <input value={qty} onChange={(e) => setQty(Math.min(max, Math.max(1, Number(e.target.value.replace(/\D/g, "")) || 1)))} className="w-10 bg-transparent text-center font-semibold outline-none" inputMode="numeric" />
          <button type="button" onClick={() => setQty((q) => Math.min(max, q + 1))} className="grid h-12 w-12 place-items-center" aria-label="+"><Plus size={16} /></button>
        </div>
        <button type="button" onClick={add} disabled={v.stock === 0 || pending} className="btn-primary flex-1 py-3.5"><ShoppingBag size={18} /> {labels.addToCart}</button>
        <OneClickDialog lang={lang} variantId={v.id} quantity={qty} productName={`${productName}, ${v.label}`} disabled={v.stock === 0} labels={oneClick} />
      </div>

      {notice && (
        <p className={`mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl p-3 text-sm ${notice.ok ? "bg-olive-pale text-olive-dark" : "bg-clay/10 text-clay-dark"}`}>
          {notice.ok && <Check size={16} />} {notice.text}
          {notice.ok && <Link href={`/${lang}/cart`} className="font-semibold underline underline-offset-2">{labels.goToCart}</Link>}
        </p>
      )}
    </div>
  );
}

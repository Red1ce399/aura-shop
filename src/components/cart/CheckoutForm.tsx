"use client";
// Форма оформления заказа. Стоимость доставки пересчитывается на лету,
// но итог на сервере всё равно считается заново.
import { startTransition, useActionState, useState } from "react";
import { placeOrderAction, type CheckoutState } from "@/lib/actions/checkout";
import { deliveryCost, DELIVERY_METHODS, PAYMENT_METHODS, type DeliveryMethodCode, type DeliveryRates } from "@/lib/delivery";
import { LegalConsent } from "@/components/forms/LegalConsent";

type Labels = Record<
  | "contacts" | "name" | "phone" | "email" | "deliveryTitle" | "PICKUP" | "COURIER" | "EXPRESS" | "REGION" | "free" | "city" | "address" | "comment"
  | "paymentTitle" | "paymentNote" | "CASH" | "CARD" | "CLICK" | "BANK_TRANSFER" | "consent" | "submit" | "summary"
  | "subtotal" | "discount" | "delivery" | "total" | "pieces" | "bonus",
  string
>;

type Line = { id: string; name: string; variantLabel: string; quantity: number; lineTotalText: string };

type Props = {
  lang: string;
  rates: DeliveryRates;
  itemsTotal: number;
  subtotalText: string;
  discountText: string | null;
  promoText: { label: string; amount: string } | null;
  bonusSpent: number; // баллы к списанию (уже ограничены лимитом)
  count: number;
  lines: Line[];
  defaults: { name?: string; phone?: string; email?: string; city?: string; address?: string };
  labels: Labels;
  errors: Record<string, string>;
  intl: string; // локаль для форматирования сумм
  currency: string;
};

export function CheckoutForm({ lang, rates, itemsTotal, subtotalText, discountText, promoText, bonusSpent, count, lines, defaults, labels, errors, intl, currency }: Props) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrderAction, null);
  const [method, setMethod] = useState<DeliveryMethodCode>("COURIER");
  const money = (n: number) => `${new Intl.NumberFormat(intl, { maximumFractionDigits: 0 }).format(n)} ${currency}`;
  const delivery = deliveryCost(method, itemsTotal, rates);
  const err = (field: string) => (state?.field === field && state.error ? <p className="mt-1 text-sm text-clay-dark">{errors[state.error] ?? state.error}</p> : null);

  return (
    // Отправка через onSubmit, а не action={…}: так React не очищает поля, если сервер вернул ошибку
    <form
      onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }}
      className="grid gap-8 lg:grid-cols-[1fr_400px]"
    >
      <input type="hidden" name="lang" value={lang} />
      <div className="space-y-6">
        {/* Контакты */}
        <fieldset className="rounded-studio border border-line bg-paper p-6">
          <legend className="px-2 font-display text-2xl">{labels.contacts}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><input name="name" required minLength={2} autoComplete="name" defaultValue={defaults.name} placeholder={labels.name} className="field" />{err("name")}</div>
            <div><input name="phone" required type="tel" autoComplete="tel" defaultValue={defaults.phone} placeholder={`${labels.phone}: +998 __ ___ __ __`} className="field" />{err("phone")}</div>
            <div className="sm:col-span-2"><input name="email" type="email" autoComplete="email" defaultValue={defaults.email} placeholder={labels.email} className="field" />{err("email")}</div>
          </div>
        </fieldset>

        {/* Доставка */}
        <fieldset className="rounded-studio border border-line bg-paper p-6">
          <legend className="px-2 font-display text-2xl">{labels.deliveryTitle}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {DELIVERY_METHODS.map((m) => {
              const cost = deliveryCost(m, itemsTotal, rates);
              return (
                <label key={m} className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-4 transition ${method === m ? "border-ink bg-pearl" : "border-line hover:border-ink/50"}`}>
                  <span className="flex items-center gap-3">
                    <input type="radio" name="deliveryMethod" value={m} checked={method === m} onChange={() => setMethod(m)} className="accent-clay" />
                    <span className="text-sm font-medium">{labels[m]}</span>
                  </span>
                  <span className={`shrink-0 text-sm ${cost === 0 ? "font-semibold text-olive-dark" : "text-muted"}`}>{cost === 0 ? labels.free : money(cost)}</span>
                </label>
              );
            })}
          </div>
          {method !== "PICKUP" && (
            <div className="mt-4 grid gap-3 sm:grid-cols-[200px_1fr]">
              <input name="city" defaultValue={defaults.city} placeholder={labels.city} autoComplete="address-level2" className="field" />
              <div><input name="address" required minLength={5} defaultValue={defaults.address} autoComplete="street-address" placeholder={labels.address} className="field" />{err("address")}</div>
            </div>
          )}
        </fieldset>

        {/* Оплата */}
        <fieldset className="rounded-studio border border-line bg-paper p-6">
          <legend className="px-2 font-display text-2xl">{labels.paymentTitle}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {PAYMENT_METHODS.map((m, i) => (
              <label key={m} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line p-4 text-sm font-medium has-[:checked]:border-ink has-[:checked]:bg-pearl">
                <input type="radio" name="paymentMethod" value={m} defaultChecked={i === 0} className="accent-clay" /> {labels[m]}
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">{labels.paymentNote}</p>
        </fieldset>

        <fieldset className="rounded-studio border border-line bg-paper p-6">
          <legend className="px-2 font-display text-2xl">{labels.comment}</legend>
          <textarea name="comment" rows={3} maxLength={1000} className="field resize-y" />
        </fieldset>
      </div>

      {/* Итог заказа */}
      <aside className="h-fit rounded-studio border border-line bg-paper p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-2xl">{labels.summary}</h2>
        <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1 text-sm">
          {lines.map((l) => (
            <li key={l.id} className="flex justify-between gap-3">
              <span className="min-w-0"><span className="line-clamp-2">{l.name}</span><span className="text-muted">{l.variantLabel} × {l.quantity}</span></span>
              <span className="shrink-0 font-medium">{l.lineTotalText}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">{labels.subtotal} ({count} {labels.pieces})</dt><dd>{subtotalText}</dd></div>
          {discountText && <div className="flex justify-between text-clay-dark"><dt>{labels.discount}</dt><dd>−{discountText}</dd></div>}
          {promoText && <div className="flex justify-between text-clay-dark"><dt>{promoText.label}</dt><dd>−{promoText.amount}</dd></div>}
          {bonusSpent > 0 && <div className="flex justify-between text-clay-dark"><dt>{labels.bonus}</dt><dd>−{money(bonusSpent)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">{labels.delivery}</dt><dd>{delivery === 0 ? labels.free : money(delivery)}</dd></div>
        </dl>
        <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span className="font-semibold">{labels.total}</span>
          <strong className="text-2xl">{money(itemsTotal - bonusSpent + delivery)}</strong>
        </div>

        <div className="mt-5"><LegalConsent lang={lang} text={labels.consent} /></div>
        {err("consent")}
        {state?.error && !state.field && <p className="mt-3 rounded-xl bg-clay/10 p-3 text-sm text-clay-dark">{state.message ?? errors[state.error] ?? state.error}</p>}
        <button disabled={pending} className="btn-primary mt-5 w-full">{labels.submit}</button>
      </aside>
    </form>
  );
}

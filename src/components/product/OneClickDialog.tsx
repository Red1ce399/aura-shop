"use client";
// «Купить в 1 клик»: имя и телефон — заказ создаётся сразу, менеджер перезванивает.
import { useActionState, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Zap } from "lucide-react";
import { oneClickAction, type CheckoutState } from "@/lib/actions/checkout";
import { LegalConsent } from "@/components/forms/LegalConsent";

export type OneClickLabels = {
  button: string; title: string; text: string; done: string; name: string; phone: string; submit: string; close: string; consent: string;
  errors: Record<string, string>;
};

export function OneClickDialog({ lang, variantId, quantity, productName, disabled, labels }: { lang: string; variantId: string; quantity: number; productName: string; disabled?: boolean; labels: OneClickLabels }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<CheckoutState, FormData>(oneClickAction, null);

  return (
    <>
      <button type="button" disabled={disabled} onClick={() => setOpen(true)} className="btn-secondary py-3.5"><Zap size={16} /> {labels.button}</button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] grid place-items-center bg-ink/40 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
            <motion.div initial={{ y: 20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, scale: 0.97 }} onClick={(e) => e.stopPropagation()} className="relative w-full max-w-md rounded-studio bg-paper p-7 shadow-floating">
              <button type="button" onClick={() => setOpen(false)} aria-label={labels.close} className="absolute right-5 top-5 text-muted hover:text-ink"><X size={20} /></button>
              <h2 className="font-display text-3xl">{labels.title}</h2>
              <p className="mt-2 text-sm font-medium">{productName} × {quantity}</p>
              {state?.ok ? (
                <p className="mt-6 rounded-xl bg-olive-pale p-4 text-olive-dark">{labels.done.replace("{n}", state.number ?? "")}</p>
              ) : (
                <form action={action} className="mt-4 space-y-3">
                  <p className="text-sm text-muted">{labels.text}</p>
                  <input type="hidden" name="lang" value={lang} />
                  <input type="hidden" name="variantId" value={variantId} />
                  <input type="hidden" name="quantity" value={quantity} />
                  <input name="name" required minLength={2} autoComplete="name" placeholder={labels.name} className="field" />
                  <input name="phone" required type="tel" autoComplete="tel" placeholder="+998 __ ___ __ __" className="field" />
                  {state?.error && <p className="text-sm text-clay-dark">{labels.errors[state.error] ?? state.error}</p>}
                  <LegalConsent lang={lang} text={labels.consent} />
                  <button disabled={pending} className="btn-primary w-full">{labels.submit}</button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

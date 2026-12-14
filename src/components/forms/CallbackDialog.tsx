"use client";
// Кнопка «Обратный звонок» с модальным окном заявки
import { useActionState, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PhoneCall, X } from "lucide-react";
import { callbackAction, type FormState } from "@/lib/actions/forms";
import { LegalConsent } from "./LegalConsent";

type Labels = { title: string; text: string; name: string; phone: string; topic: string; submit: string; done: string; close: string; errPhone: string; consent: string };

export function CallbackDialog({ labels, lang, topic, trigger, className }: { labels: Labels; lang: string; topic?: string; trigger: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<FormState, FormData>(callbackAction, null);

  return (
    <>
      <button onClick={() => setOpen(true)} className={className ?? "flex items-center gap-1.5 hover:text-white"}>
        <PhoneCall size={13} /> {trigger}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] grid place-items-center bg-ink/40 p-4 text-ink backdrop-blur-sm" onClick={() => setOpen(false)}>
            <motion.div initial={{ y: 20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, scale: 0.97 }} onClick={(e) => e.stopPropagation()} className="relative w-full max-w-md rounded-studio bg-paper p-7 shadow-floating">
              <button onClick={() => setOpen(false)} aria-label={labels.close} className="absolute right-5 top-5 text-muted hover:text-ink"><X size={20} /></button>
              <h2 className="font-display text-3xl">{labels.title}</h2>
              {state?.ok ? (
                <p className="mt-6 rounded-xl bg-olive-pale p-4 text-olive-dark">{labels.done}</p>
              ) : (
                <form action={action} className="mt-5 space-y-3">
                  <p className="text-sm text-muted">{labels.text}</p>
                  <input name="name" required minLength={2} placeholder={labels.name} className="field" />
                  <input name="phone" required type="tel" placeholder="+998 __ ___ __ __" className="field" />
                  <input name="topic" defaultValue={topic} placeholder={labels.topic} className="field" />
                  {state?.error === "errPhone" && <p className="text-sm text-clay-dark">{labels.errPhone}</p>}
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

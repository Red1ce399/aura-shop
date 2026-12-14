"use client";
// Подписка на акции в подвале сайта
import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { subscribeAction, type FormState } from "@/lib/actions/forms";

type Labels = { placeholder: string; button: string; done: string; consent: string };

export function SubscribeForm({ labels, lang }: { labels: Labels; lang: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribeAction, null);
  if (state?.ok) return <p className="rounded-xl bg-white/10 p-4 text-sm">{labels.done}</p>;
  return (
    <form action={action}>
      <div className="flex overflow-hidden rounded-full border border-white/20 focus-within:border-white/60">
        <input name="contact" required minLength={5} placeholder={labels.placeholder} className="min-w-0 flex-1 bg-transparent px-5 py-3 text-sm text-white outline-none placeholder:text-white/40" />
        <button disabled={pending} aria-label={labels.button} className="m-1 flex items-center gap-2 rounded-full bg-clay px-4 text-sm font-semibold transition hover:bg-clay-dark">
          <span className="hidden sm:inline">{labels.button}</span><ArrowRight size={16} />
        </button>
      </div>
      <a href={`/${lang}/page/privacy-policy`} className="mt-2 block text-xs text-white/40 underline-offset-2 hover:underline">
        {labels.consent}
      </a>
    </form>
  );
}

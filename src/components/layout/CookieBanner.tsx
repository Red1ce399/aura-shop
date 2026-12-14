"use client";
// Уведомление о cookie. Сайт использует только технически необходимые cookie
// (корзина, вход, язык, сравнение), поэтому достаточно уведомить и дать ссылку на политику.
import { useState } from "react";
import { COOKIE_NOTICE } from "@/lib/cookieNotice";

export function CookieBanner({ lang, text, accept, policy }: { lang: string; text: string; accept: string; policy: string }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  function close() {
    // Запоминаем на год; SameSite=Lax, флаг Secure добавится на HTTPS
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${COOKIE_NOTICE}=1; Max-Age=${60 * 60 * 24 * 365}; Path=/; SameSite=Lax${secure}`;
    setOpen(false);
  }

  return (
    <div role="region" aria-label="Cookie" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-studio border border-line bg-paper/95 p-4 shadow-card backdrop-blur sm:inset-x-6 sm:bottom-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <p className="flex-1 text-sm text-ink">
          {text}{" "}
          <a href={`/${lang}/page/privacy-policy#cookie`} className="whitespace-nowrap text-clay underline-offset-2 hover:underline">{policy}</a>
        </p>
        <button type="button" onClick={close} className="btn-primary shrink-0 px-5 py-2.5 text-sm">{accept}</button>
      </div>
    </div>
  );
}

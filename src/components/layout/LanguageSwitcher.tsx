"use client";
// Переключатель языка: меняет первый сегмент адреса и запоминает выбор в cookie на год.
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, Globe } from "lucide-react";
import { LOCALES, LOCALE_COOKIE, LOCALE_NAMES, type Locale } from "@/i18n/config";

export function LanguageSwitcher({ lang, label, dark = false }: { lang: Locale; label: string; dark?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const search = useSearchParams();
  const router = useRouter();

  // Закрытие по клику вне списка
  useEffect(() => {
    const onClick = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function choose(next: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    const rest = pathname.split("/").slice(2).join("/");
    const query = search.toString();
    router.push(`/${next}${rest ? `/${rest}` : ""}${query ? `?${query}` : ""}`);
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((v) => !v)} aria-label={label} aria-expanded={open} className={`flex items-center gap-1.5 text-xs uppercase tracking-wider ${dark ? "text-white/70 hover:text-white" : "text-muted hover:text-ink"}`}>
        <Globe size={14} /> {lang}
      </button>
      {open && (
        <ul className="absolute right-0 top-7 z-50 w-44 overflow-hidden rounded-xl border border-line bg-paper py-1 text-sm text-ink shadow-floating">
          {LOCALES.map((l) => (
            <li key={l}>
              <button onClick={() => choose(l)} className="flex w-full items-center justify-between px-4 py-2 text-left hover:bg-pearl">
                {LOCALE_NAMES[l]} {l === lang && <Check size={14} className="text-clay" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

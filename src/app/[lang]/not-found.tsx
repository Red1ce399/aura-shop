// Страница 404 на языке пользователя
import Link from "next/link";
import { lang as rootLang } from "next/root-params";
import { getDictionary } from "@/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";

export default async function NotFound() {
  const raw = await rootLang();
  const lang = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await getDictionary(lang);
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center">
      <p className="font-display text-[120px] leading-none text-clay">404</p>
      <h1 className="mt-4 font-display text-4xl">{dict.common.notFoundTitle}</h1>
      <p className="mt-4 text-muted">{dict.common.notFoundText}</p>
      <div className="mt-8 flex gap-3">
        <Link href={`/${lang}`} className="btn-primary">{dict.common.toHome}</Link>
        <Link href={`/${lang}/catalog`} className="btn-secondary">{dict.common.catalog}</Link>
      </div>
    </section>
  );
}

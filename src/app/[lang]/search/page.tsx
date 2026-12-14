// Поиск по товарам: ?q=…
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Search } from "lucide-react";
import { getDictionary, t } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import { ProductListing } from "@/components/catalog/ProductListing";

export async function generateMetadata({ params }: PageProps<"/[lang]/search">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: (await getDictionary(lang)).catalog.searchTitle, robots: { index: false } } : {};
}

export default async function SearchPage({ params, searchParams }: PageProps<"/[lang]/search">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, sp] = await Promise.all([getDictionary(lang), searchParams]);
  const q = (typeof sp.q === "string" ? sp.q : "").trim().slice(0, 100);

  return (
    <section className="container-page py-8">
      <Breadcrumbs items={[{ href: `/${lang}`, label: dict.common.home }, { label: dict.catalog.searchTitle }]} />
      <h1 className="font-display text-4xl sm:text-5xl">
        {dict.catalog.searchTitle}{q && <span className="text-muted"> {t(dict.catalog.searchFor, { q })}</span>}
      </h1>
      {/* Поле поиска на странице — главное на телефоне, где в шапке только иконка */}
      <form className="mt-6 max-w-2xl">
        <label className="flex items-center gap-2 rounded-full border border-line bg-paper px-5 py-3 focus-within:border-ink">
          <Search size={18} className="text-muted" />
          <input name="q" defaultValue={q} autoFocus={!q} placeholder={dict.common.searchPlaceholder} className="w-full bg-transparent outline-none" />
          <button className="btn-primary py-2">{dict.common.search}</button>
        </label>
      </form>
      {q && (
        <div className="mt-8">
          <ProductListing lang={lang} basePath={`/${lang}/search`} searchParams={sp} query={{ q }} />
        </div>
      )}
    </section>
  );
}

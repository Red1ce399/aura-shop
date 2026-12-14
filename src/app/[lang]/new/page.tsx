// Новинки
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import { ProductListing } from "@/components/catalog/ProductListing";

export async function generateMetadata({ params }: PageProps<"/[lang]/new">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: (await getDictionary(lang)).catalog.newTitle } : {};
}

export default async function NewPage({ params, searchParams }: PageProps<"/[lang]/new">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, sp] = await Promise.all([getDictionary(lang), searchParams]);
  return (
    <section className="container-page py-8">
      <Breadcrumbs items={[{ href: `/${lang}`, label: dict.common.home }, { label: dict.catalog.newTitle }]} />
      <h1 className="mb-8 font-display text-4xl sm:text-5xl">{dict.catalog.newTitle}</h1>
      <ProductListing lang={lang} basePath={`/${lang}/new`} searchParams={sp} query={{ onlyNew: true }} />
    </section>
  );
}

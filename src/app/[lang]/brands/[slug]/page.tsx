// Страница бренда: описание и товары бренда с фильтрами
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getDictionary, localized } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import { ProductListing } from "@/components/catalog/ProductListing";

const load = (slug: string) => prisma.brand.findUnique({ where: { slug } });

export async function generateMetadata({ params }: PageProps<"/[lang]/brands/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const brand = await load(slug);
  return brand ? { title: brand.name, description: brand.description ?? undefined } : {};
}

export default async function BrandPage({ params, searchParams }: PageProps<"/[lang]/brands/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const brand = await load(slug);
  if (!brand) notFound();
  const [dict, sp] = await Promise.all([getDictionary(lang), searchParams]);

  return (
    <section className="container-page py-8">
      <Breadcrumbs items={[{ href: `/${lang}`, label: dict.common.home }, { href: `/${lang}/brands`, label: dict.catalog.brandsTitle }, { label: brand.name }]} />
      <div className="mb-8 rounded-studio bg-ink p-8 text-white sm:p-10">
        <p className="kicker text-white/50">{brand.country}</p>
        <h1 className="font-display text-5xl">{brand.name}</h1>
        {lang === "ru" && brand.description && <p className="mt-4 max-w-2xl text-white/70">{localized(brand, "description", lang)}</p>}
      </div>
      <ProductListing lang={lang} basePath={`/${lang}/brands/${slug}`} searchParams={sp} query={{ brandId: brand.id }} hideBrandFilter />
    </section>
  );
}

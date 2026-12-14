// Список брендов с количеством товаров, сгруппированный по первой букве
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";

export async function generateMetadata({ params }: PageProps<"/[lang]/brands">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: (await getDictionary(lang)).catalog.brandsTitle } : {};
}

export default async function BrandsPage({ params }: PageProps<"/[lang]/brands">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, brands] = await Promise.all([
    getDictionary(lang),
    prisma.brand.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: { where: { status: "ACTIVE" } } } } } }),
  ]);
  const groups = new Map<string, typeof brands>();
  for (const b of brands) { const k = b.name[0].toUpperCase(); groups.set(k, [...(groups.get(k) ?? []), b]); }

  return (
    <section className="container-page py-8">
      <Breadcrumbs items={[{ href: `/${lang}`, label: dict.common.home }, { label: dict.catalog.brandsTitle }]} />
      <h1 className="mb-10 font-display text-4xl sm:text-5xl">{dict.catalog.brandsTitle}</h1>
      <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {[...groups.entries()].map(([letter, list]) => (
          <div key={letter}>
            <p className="mb-3 font-display text-3xl text-clay">{letter}</p>
            <ul className="space-y-2">
              {list.map((b) => (
                <li key={b.id}>
                  <Link href={`/${lang}/brands/${b.slug}`} className="flex items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 transition hover:bg-paper">
                    <span className="font-medium">{b.name}</span>
                    <span className="text-xs text-muted">{b.country} · {b._count.products}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

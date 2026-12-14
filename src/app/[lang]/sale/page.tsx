// Акции: все товары со скидкой + список действующих акций
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarClock } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDate, getDictionary, localized, t } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import { ProductListing } from "@/components/catalog/ProductListing";

export async function generateMetadata({ params }: PageProps<"/[lang]/sale">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: (await getDictionary(lang)).catalog.saleTitle } : {};
}

export default async function SalePage({ params, searchParams }: PageProps<"/[lang]/sale">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const now = new Date();
  const [dict, sp, promos] = await Promise.all([
    getDictionary(lang), searchParams,
    prisma.discount.findMany({ where: { code: null, isActive: true, startsAt: { lte: now }, OR: [{ endsAt: null }, { endsAt: { gt: now } }] }, orderBy: { endsAt: "asc" } }),
  ]);

  return (
    <section className="container-page py-8">
      <Breadcrumbs items={[{ href: `/${lang}`, label: dict.common.home }, { label: dict.catalog.saleTitle }]} />
      <h1 className="font-display text-4xl sm:text-5xl">{dict.catalog.saleTitle}</h1>
      {promos.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-3">
          {promos.map((p) => (
            <li key={p.id} className="rounded-soft border border-clay/30 bg-clay-pale/50 px-4 py-3 text-sm">
              <p className="font-semibold">{localized(p, "name", lang)}</p>
              {p.endsAt && <p className="mt-1 flex items-center gap-1.5 text-xs text-clay-dark"><CalendarClock size={13} /> {t(dict.product.endsIn, { date: formatDate(p.endsAt, lang) })}</p>}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-8">
        <ProductListing lang={lang} basePath={`/${lang}/sale`} searchParams={sp} query={{ onlySale: true }} />
      </div>
    </section>
  );
}

// Сравнение товаров: таблица характеристик (строки — объединение всех атрибутов выбранных товаров)
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GitCompareArrows } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { getDictionary, localized, t } from "@/i18n";
import { prisma } from "@/lib/db";
import { COMPARE_LIMIT, getCompareIds } from "@/lib/compare";
import { cardInclude, toCards } from "@/lib/products";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import { Price } from "@/components/product/Price";
import { ProductVisual } from "@/components/product/ProductVisual";
import { CompareButton } from "@/components/user/UserState";
import { ClearCompareButton } from "@/components/user/ClearCompareButton";

export async function generateMetadata({ params }: PageProps<"/[lang]/compare">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: (await getDictionary(lang)).compare.title, robots: { index: false } };
}

export default async function ComparePage({ params }: PageProps<"/[lang]/compare">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, ids] = await Promise.all([getDictionary(lang), getCompareIds()]);
  const c = dict.compare;
  const rows = await prisma.product.findMany({
    where: { id: { in: ids }, status: "ACTIVE" },
    include: { ...cardInclude, attributes: { orderBy: { id: "asc" } } },
  });
  // Порядок — как добавляли
  rows.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  const cards = await toCards(rows, lang);

  // Строки таблицы: все коды атрибутов, кроме служебного образца цвета
  const attrRows = new Map<string, string>();
  for (const p of rows) for (const at of p.attributes) if (at.code !== "swatch" && !attrRows.has(at.code)) attrRows.set(at.code, localized(at, "name", lang));
  const value = (productId: string, code: string) => {
    const at = rows.find((p) => p.id === productId)?.attributes.find((x) => x.code === code);
    return at ? localized(at, "value", lang) : "—";
  };

  return (
    <section className="container-page py-8">
      <Breadcrumbs items={[{ href: `/${lang}`, label: dict.common.home }, { label: c.title }]} />
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-5xl">{c.title}</h1>
        {cards.length > 0 && <ClearCompareButton label={c.clear} />}
      </div>
      <p className="mt-2 text-sm text-muted">{t(c.limitNote, { n: COMPARE_LIMIT })}</p>

      {cards.length === 0 ? (
        <div className="mt-10 rounded-studio border border-dashed border-line p-12 text-center">
          <GitCompareArrows size={40} strokeWidth={1.2} className="mx-auto text-muted" />
          <p className="mt-4 text-muted">{c.empty}</p>
          <Link href={`/${lang}/catalog`} className="btn-primary mt-6 inline-flex">{dict.cart.toCatalog}</Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-studio border border-line bg-paper">
          <table className="w-full min-w-[640px] table-fixed text-sm">
            <thead>
              <tr>
                <th className="w-44 p-4 text-left align-bottom font-normal text-muted">{c.param}</th>
                {cards.map((p) => (
                  <th key={p.id} className="p-4 text-left align-top font-normal">
                    <div className="relative">
                      <div className="absolute right-0 top-0 z-10"><CompareButton productId={p.id} /></div>
                      <Link href={`/${lang}/product/${p.slug}`} className="block">
                        <div className="grid aspect-square place-items-center rounded-soft bg-pearl"><ProductVisual swatch={p.swatch} unit={p.unit} brand={p.brand.name} /></div>
                        <p className="mt-3 font-display text-lg leading-snug hover:text-clay">{p.name}</p>
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="p-4 text-muted">{c.price}</td>
                {cards.map((p) => <td key={p.id} className="p-4"><Price price={p.price} lang={lang} currency={dict.common.currency} from={p.variantsCount > 1 ? dict.common.from : undefined} /></td>)}
              </tr>
              <tr>
                <td className="p-4 text-muted">{dict.product.brand}</td>
                {cards.map((p) => <td key={p.id} className="p-4">{p.brand.name}</td>)}
              </tr>
              {[...attrRows].map(([code, name]) => {
                // Подсвечиваем строки, где значения различаются
                const values = cards.map((p) => value(p.id, code));
                const differs = new Set(values).size > 1;
                return (
                  <tr key={code} className={differs ? "bg-gold/5" : ""}>
                    <td className="p-4 text-muted">{name}</td>
                    {cards.map((p, i) => <td key={p.id} className="p-4">{values[i]}</td>)}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

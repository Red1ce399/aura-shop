// Избранные товары (актуальные цены и наличие)
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { cardInclude, toCards } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";

export async function generateMetadata({ params }: PageProps<"/[lang]/account/favorites">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: (await getDictionary(lang)).account.favorites, robots: { index: false } };
}

export default async function FavoritesPage({ params }: PageProps<"/[lang]/account/favorites">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const user = await requireUser(lang, `/${lang}/account/favorites`);
  const [dict, favs] = await Promise.all([
    getDictionary(lang),
    prisma.favorite.findMany({ where: { userId: user.id, product: { status: "ACTIVE" } }, orderBy: { createdAt: "desc" }, include: { product: { include: cardInclude } } }),
  ]);
  const cards = await toCards(favs.map((f) => f.product), lang);

  return (
    <div>
      <h1 className="mb-6 font-display text-4xl">{dict.account.favorites}</h1>
      {cards.length === 0 ? (
        <div className="rounded-studio border border-dashed border-line p-8 text-center">
          <p className="text-muted">{dict.account.noFavorites}</p>
          <Link href={`/${lang}/catalog`} className="btn-primary mt-5 inline-flex">{dict.cart.toCatalog}</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
          {cards.map((p) => <ProductCard key={p.id} p={p} lang={lang} dict={dict} />)}
        </div>
      )}
    </div>
  );
}

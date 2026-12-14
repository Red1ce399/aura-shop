// Главная страница витрины
import Link from "next/link";
import { ArrowUpRight, Award, Palette, Truck, Users } from "lucide-react";
import { getDictionary, t } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { getCategoryTree } from "@/lib/catalog";
import { CategoryIcon } from "@/components/layout/CategoryIcon";
import { HomeHero } from "@/components/home/HomeHero";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { pickProducts } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";
import { HomeProductTabs } from "@/components/home/HomeProductTabs";

// Оформление плиток категорий — по кругу
const TILE_STYLES = ["texture text-ink", "texture-dark text-white", "bg-olive text-white", "bg-plum text-white", "bg-clay text-white", "bg-paper text-ink border border-line"];

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, tree, hits, novelties, all, brands] = await Promise.all([
    getDictionary(lang), getCategoryTree(lang),
    pickProducts({ isFeatured: true }, lang, 8),
    pickProducts({ isNew: true }, lang, 8),
    pickProducts({}, lang, 200),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
  ]);
  const sale = all.filter((p) => p.price.discount > 0).sort((a, b) => b.price.percent - a.price.percent).slice(0, 8);
  const h = dict.home;
  const grid = (items: typeof hits) => (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
      {items.map((p) => <ProductCard key={p.id} p={p} lang={lang} dict={dict} />)}
    </div>
  );

  // Сетка из 5 колонок: первая плитка 2×2, последняя растягивается, чтобы ряд не оставался неполным
  const cells = 4 + (tree.length - 1);
  const lastSpan = cells % 5 === 0 ? 1 : 1 + (5 - (cells % 5));
  const spanClass: Record<number, string> = { 1: "", 2: "lg:col-span-2", 3: "lg:col-span-3", 4: "lg:col-span-4", 5: "lg:col-span-5" };

  const advantages = [
    { icon: Award, text: h.advantages1 },
    { icon: Palette, text: h.advantages2 },
    { icon: Truck, text: h.advantages3 },
    { icon: Users, text: h.advantages4 },
  ];

  return (
    <>
      <HomeHero lang={lang} t={h} />

      {/* Преимущества */}
      <section className="container-page pb-16">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {advantages.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-4 rounded-soft border border-line bg-paper p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-clay-pale text-clay-dark"><Icon size={20} /></span>
              <span className="text-sm font-medium">{text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Разделы каталога */}
      <section className="container-page pb-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="kicker text-clay">{h.categoriesKicker}</p>
            <h2 className="font-display text-4xl sm:text-5xl">{h.categoriesTitle}</h2>
          </div>
          <Link href={`/${lang}/catalog`} className="hidden text-sm font-semibold sm:block">{dict.common.showAll} <ArrowUpRight className="ml-1 inline" size={16} /></Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {tree.map((c, i) => (
            <Link
              key={c.id} href={`/${lang}/catalog/${c.slug}`}
              className={`${TILE_STYLES[i % TILE_STYLES.length]} grain group relative flex min-h-56 flex-col justify-between overflow-hidden rounded-soft p-5 transition duration-300 hover:-translate-y-1.5 hover:shadow-card ${i === 0 ? "lg:col-span-2 lg:row-span-2 lg:min-h-[28rem]" : ""} ${i > 0 && i === tree.length - 1 ? spanClass[lastSpan] : ""}`}
            >
              <div className="relative z-10 flex items-start justify-between">
                <CategoryIcon name={c.icon} size={i === 0 ? 30 : 24} strokeWidth={1.4} />
                <ArrowUpRight size={20} className="opacity-0 transition group-hover:opacity-100" />
              </div>
              <div className="relative z-10">
                <h3 className={`font-display leading-tight ${i === 0 ? "text-4xl" : "text-2xl"}`}>{c.name}</h3>
                <p className="mt-2 text-xs opacity-70">{c.children.slice(0, 3).map((s) => s.name).join(" · ")}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Подборки товаров */}
      <section className="mb-20 bg-paper py-20">
        <div className="container-page">
          <HomeProductTabs kicker={h.productsKicker} title={h.productsTitle} tabs={[
            { id: "hits", label: h.tabHits, content: grid(hits) },
            { id: "new", label: h.tabNew, content: grid(novelties) },
            { id: "sale", label: h.tabSale, content: grid(sale) },
          ]} />
        </div>
      </section>

      {/* Бренды */}
      <section className="container-page pb-20">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-3xl sm:text-4xl">{h.brandsTitle}</h2>
          <Link href={`/${lang}/brands`} className="text-sm font-semibold">{dict.common.showAll} <ArrowUpRight className="ml-1 inline" size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {brands.map((b) => (
            <Link key={b.id} href={`/${lang}/brands/${b.slug}`} className="grid h-20 place-items-center rounded-soft border border-line bg-paper px-3 text-center font-display text-lg text-ink/70 transition hover:border-ink hover:text-ink">{b.name}</Link>
          ))}
        </div>
      </section>

      {/* Доставка и лояльность */}
      <section className="container-page grid gap-3 lg:grid-cols-3">
        <div className="hover-sheen rounded-studio bg-olive p-8 text-white lg:col-span-2">
          <Truck className="mb-16" size={27} strokeWidth={1.4} />
          <h2 className="max-w-xl font-display text-4xl sm:text-5xl">{h.deliveryTitle1}<br /><i>{h.deliveryTitle2}</i></h2>
          <p className="mt-5 max-w-md text-sm leading-6 text-white/75">{h.deliveryText}</p>
          <Link href={`/${lang}/page/delivery`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold transition hover:gap-4">{dict.common.more} <ArrowUpRight size={16} /></Link>
        </div>
        <div className="hover-sheen flex flex-col justify-between rounded-studio bg-clay p-8 text-white">
          <p className="text-xs uppercase tracking-[.2em] text-white/70">{h.loyaltyKicker}</p>
          <div className="mt-16">
            <p className="font-display text-5xl">{h.loyaltyTitle}</p>
            <p className="mt-3 text-sm leading-6 text-white/80">{h.loyaltyText}</p>
            <p className="mt-3 text-sm font-semibold">{t(dict.auth.welcomeBonus)}</p>
            <Link href={`/${lang}/loyalty`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold transition hover:gap-4">{h.loyaltyCta} <ArrowUpRight size={16} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}

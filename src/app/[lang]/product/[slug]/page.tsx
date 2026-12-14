// Карточка товара
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, Palette, ShieldCheck, Star, Truck } from "lucide-react";
import { prisma } from "@/lib/db";
import { checkoutErrors, formatDate, formatPrice, getDictionary, localized, t } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { getAncestorMap, getCategoryPath } from "@/lib/catalog";
import { cardInclude, getPricingRules, toCards } from "@/lib/products";
import { priceVariant } from "@/lib/pricing";
import { markdownToHtml } from "@/lib/markdown";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import { ProductVisual } from "@/components/product/ProductVisual";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductTabs } from "@/components/product/ProductTabs";
import { ReviewForm } from "@/components/product/ReviewForm";
import { VariantPicker, type VariantOption } from "@/components/product/VariantPicker";
import { CompareButton, FavoriteButton } from "@/components/user/UserState";

const load = (slug: string) =>
  prisma.product.findFirst({
    where: { slug, status: "ACTIVE" },
    include: {
      brand: true,
      variants: { orderBy: { sortOrder: "asc" } },
      attributes: { orderBy: { sortOrder: "asc" } },
      reviews: { where: { isApproved: true }, orderBy: { createdAt: "desc" } },
      accessories: { orderBy: { sortOrder: "asc" }, include: { to: { include: cardInclude } } },
    },
  });

export async function generateMetadata({ params }: PageProps<"/[lang]/product/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = await load(slug);
  if (!p || !isLocale(lang)) return {};
  return { title: localized(p, "name", lang), description: p.seoDescription ?? p.shortDescription ?? undefined };
}

export default async function ProductPage({ params }: PageProps<"/[lang]/product/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const p = await load(slug);
  if (!p) notFound();

  const [dict, path, rules, ancestors, similarRows] = await Promise.all([
    getDictionary(lang), getCategoryPath(p.categoryId, lang), getPricingRules(), getAncestorMap(),
    prisma.product.findMany({ where: { categoryId: p.categoryId, status: "ACTIVE", id: { not: p.id } }, include: cardInclude, take: 8 }),
  ]);
  const cur = dict.common.currency;
  const ctx = { id: p.id, brandId: p.brandId, categoryChain: ancestors.get(p.categoryId) ?? [p.categoryId] };
  const name = localized(p, "name", lang);
  const attr = Object.fromEntries(p.attributes.map((a) => [a.code, a.value]));
  const swatch = attr.swatch ?? "#D8CFC4";

  // Варианты с ценами — форматируем на сервере, в клиент уходят готовые строки
  const options: VariantOption[] = p.variants.map((v) => {
    const pr = priceVariant(v, ctx, rules);
    const perUnit = v.amount && v.amount > 1 && v.unit && ["л", "кг"].includes(v.unit)
      ? `${t(dict.product.pricePer, { unit: `1 ${v.unit}` })}: ${formatPrice(Math.round(pr.final / v.amount), lang, cur)}` : null;
    return { id: v.id, label: v.label, stock: v.stock, final: pr.final, base: pr.base, percent: pr.percent, finalText: formatPrice(pr.final, lang, cur), baseText: formatPrice(pr.base, lang, cur), perUnitText: perUnit };
  });
  const defaultVariant = p.variants.find((v) => v.isDefault && v.stock > 0) ?? p.variants.find((v) => v.stock > 0) ?? p.variants[0];
  const promo = priceVariant(defaultVariant, ctx, rules).rule;

  const [accessories, similar] = await Promise.all([toCards(p.accessories.map((a) => a.to), lang), toCards(similarRows, lang)]);

  // Характеристики: всё, кроме служебного образца цвета
  const specs = [
    { name: dict.product.sku, value: p.sku },
    { name: dict.product.brand, value: p.brand.name },
    ...p.attributes.filter((a) => a.code !== "swatch").map((a) => ({ name: localized(a, "name", lang), value: localized(a, "value", lang) })),
  ];

  // Микроразметка Product для поисковиков
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name, sku: p.sku, brand: { "@type": "Brand", name: p.brand.name },
    description: p.description ?? undefined,
    offers: { "@type": "AggregateOffer", priceCurrency: "UZS", lowPrice: Math.min(...options.map((o) => o.final)), highPrice: Math.max(...options.map((o) => o.final)), offerCount: options.length, availability: options.some((o) => o.stock > 0) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
    ...(p.ratingCount > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.ratingAvg, reviewCount: p.ratingCount } } : {}),
  };

  return (
    <section className="container-page py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[
        { href: `/${lang}`, label: dict.common.home },
        { href: `/${lang}/catalog`, label: dict.common.catalog },
        ...path.map((c) => ({ href: `/${lang}/catalog/${c.slug}`, label: c.name })),
        { label: name },
      ]} />

      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        {/* Иллюстрация */}
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-studio bg-paper lg:sticky lg:top-28 lg:self-start">
          <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 30% 25%, #fff, transparent 50%), linear-gradient(150deg, ${swatch}66, #f4eee5)` }} />
          <ProductVisual swatch={swatch} unit={defaultVariant.unit} brand={p.brand.name} label={defaultVariant.label} size="lg" />
          <div className="absolute left-5 top-5 flex flex-col items-start gap-2">
            {p.isNew && <span className="rounded-full bg-olive px-3 py-1 text-xs font-semibold text-white">{dict.product.new}</span>}
            {promo?.badge && <span className="rounded-full bg-ink px-3 py-1 text-xs text-white">{promo.badge}</span>}
          </div>
        </div>

        {/* Информация и покупка */}
        <div>
          <Link href={`/${lang}/brands/${p.brand.slug}`} className="text-sm uppercase tracking-[.18em] text-muted hover:text-clay">{p.brand.name}</Link>
          <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">{name}</h1>
          <p className="mt-2 text-muted">{localized(p, "shortDescription", lang)}</p>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted">
            <span>{dict.product.sku}: {p.sku}</span>
            {p.ratingCount > 0 && <span className="flex items-center gap-1"><Star size={14} className="fill-gold text-gold" /> {p.ratingAvg.toFixed(1)} · {dict.product.reviews}: {p.ratingCount}</span>}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <FavoriteButton productId={p.id} variant="full" />
            <CompareButton productId={p.id} variant="full" />
          </div>

          {promo?.endsAt && (
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-clay-pale px-4 py-2 text-sm text-clay-dark">
              <CalendarClock size={15} /> {promo.name} · {t(dict.product.endsIn, { date: formatDate(promo.endsAt, lang) })}
            </p>
          )}

          <div className="mt-6 rounded-studio border border-line bg-paper p-6">
            <VariantPicker
              lang={lang} productName={name} isTintable={p.isTintable} variants={options} defaultId={defaultVariant.id}
              labels={{ packing: dict.product.packing, quantity: dict.product.quantity, addToCart: dict.product.addToCart, inStock: dict.product.inStock, fewLeft: dict.product.fewLeft, outOfStock: dict.product.outOfStock, added: dict.product.added, goToCart: dict.cart.goToCart, stockLimit: dict.cart.stockLimit, tintColor: dict.product.tintColor }}
              oneClick={{
                button: dict.product.buyOneClick, title: dict.product.oneClickTitle, text: dict.product.oneClickText, done: dict.product.oneClickDone,
                name: dict.callback.name, phone: dict.callback.phone, submit: dict.checkout.submit, close: dict.common.close, consent: dict.auth.consent,
                errors: checkoutErrors(dict),
              }}
            />
          </div>

          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex items-center gap-3"><Truck size={18} className="text-clay" />{dict.product.delivery}</li>
            {p.isTintable && <li className="flex items-center gap-3"><Palette size={18} className="text-clay" />{dict.product.tintable}</li>}
            <li className="flex items-center gap-3"><ShieldCheck size={18} className="text-clay" />{dict.home.advantages1}</li>
          </ul>
        </div>
      </div>

      {/* Вкладки */}
      <div className="mt-16">
        <ProductTabs tabs={[
          {
            id: "desc", label: dict.product.description,
            content: (
              <div className="prose-aura max-w-3xl">
                <p>{localized(p, "description", lang)}</p>
                {p.usage && <><h3>{dict.product.usage}</h3><div dangerouslySetInnerHTML={{ __html: markdownToHtml(localized(p, "usage", lang)) }} /></>}
              </div>
            ),
          },
          {
            id: "specs", label: dict.product.specs,
            content: (
              <dl className="max-w-2xl divide-y divide-line overflow-hidden rounded-soft border border-line bg-paper">
                {specs.map((s) => (
                  <div key={s.name} className="grid grid-cols-2 gap-4 px-5 py-3 text-sm"><dt className="text-muted">{s.name}</dt><dd className="font-medium">{s.value}</dd></div>
                ))}
              </dl>
            ),
          },
          {
            id: "reviews", label: `${dict.product.reviews} (${p.reviews.length})`,
            content: (
              <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
                <ul className="space-y-4">
                  {p.reviews.length === 0 && <li className="text-muted">{dict.product.noReviews}</li>}
                  {p.reviews.map((r) => (
                    <li key={r.id} className="rounded-soft border border-line bg-paper p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold">{r.authorName}</span>
                        <span className="text-xs text-muted">{formatDate(r.createdAt, lang)}</span>
                      </div>
                      <div className="mt-1 flex">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={14} className={n <= r.rating ? "fill-gold text-gold" : "text-line"} />)}</div>
                      <p className="mt-3 text-sm leading-6">{r.text}</p>
                    </li>
                  ))}
                </ul>
                <ReviewForm productId={p.id} labels={dict.product} />
              </div>
            ),
          },
        ]} />
      </div>

      {accessories.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-8 font-display text-3xl sm:text-4xl">{dict.product.accessories}</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-5">
            {accessories.slice(0, 5).map((a) => <ProductCard key={a.id} p={a} lang={lang} dict={dict} />)}
          </div>
        </div>
      )}
      {similar.length > 0 && (
        <div className="mt-16">
          <h2 className="mb-8 font-display text-3xl sm:text-4xl">{dict.product.similar}</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-5">
            {similar.slice(0, 5).map((a) => <ProductCard key={a.id} p={a} lang={lang} dict={dict} />)}
          </div>
        </div>
      )}
    </section>
  );
}

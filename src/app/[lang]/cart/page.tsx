// Корзина: позиции с актуальными ценами и акциями, итог, прогресс до бесплатной доставки
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Coins, ShoppingBag, Truck } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { formatNumber, formatPrice, getDictionary, promoErrorText, t } from "@/i18n";
import { PromoForm } from "@/components/cart/PromoForm";
import { BonusControl } from "@/components/cart/BonusControl";
import { getDeliveryRates, loadCart } from "@/lib/cart";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import { ClearCartButton, QuantityControl, RemoveButton } from "@/components/cart/CartControls";

export async function generateMetadata({ params }: PageProps<"/[lang]/cart">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: (await getDictionary(lang)).cart.title, robots: { index: false } };
}

export default async function CartPage({ params }: PageProps<"/[lang]/cart">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, cart, rates] = await Promise.all([getDictionary(lang), loadCart(lang), getDeliveryRates()]);
  const c = dict.cart;
  const cur = dict.common.currency;
  const money = (n: number) => formatPrice(n, lang, cur);

  if (!cart || cart.lines.length === 0) {
    return (
      <section className="container-page py-16 text-center">
        <ShoppingBag size={48} className="mx-auto text-muted" strokeWidth={1.2} />
        <h1 className="mt-6 font-display text-5xl">{c.empty}</h1>
        <p className="mt-3 text-muted">{c.emptyText}</p>
        <Link href={`/${lang}/catalog`} className="btn-primary mt-8 inline-flex">{c.toCatalog}</Link>
      </section>
    );
  }

  const leftForFree = Math.max(0, rates.freeFrom - cart.goodsTotal);
  const progress = Math.min(100, Math.round((cart.goodsTotal / rates.freeFrom) * 100));

  return (
    <section className="container-page py-8">
      <Breadcrumbs items={[{ href: `/${lang}`, label: dict.common.home }, { label: c.title }]} />
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-5xl">{c.title}</h1>
        <ClearCartButton label={c.clear} confirmText={`${c.clear}?`} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Позиции */}
        <ul className="divide-y divide-line rounded-studio border border-line bg-paper">
          {cart.lines.map((l) => (
            <li key={l.id} className="flex gap-4 p-5 sm:gap-6">
              <Link href={`/${lang}/product/${l.slug}`} className="grid h-24 w-24 shrink-0 place-items-center rounded-soft" style={{ background: `linear-gradient(150deg, ${l.swatch}, #f4eee5)` }}>
                <span className="rounded-full bg-paper/85 px-2 py-0.5 text-xs font-semibold">{l.variantLabel}</span>
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wider text-muted">{l.brand}</p>
                  <Link href={`/${lang}/product/${l.slug}`} className="font-display text-xl leading-snug hover:text-clay">{l.name}</Link>
                  <p className="mt-0.5 text-sm text-muted">{l.variantLabel} · {dict.product.sku}: {l.sku}</p>
                  {l.tintColor && <p className="mt-1 text-sm">{dict.product.tintColor}: <strong>{l.tintColor}</strong></p>}
                  {l.price.rule && <p className="mt-1 inline-block rounded-full bg-clay/10 px-2.5 py-0.5 text-xs text-clay-dark">{c.autoDiscount}: {l.price.rule.name}</p>}
                  {l.quantity > l.stock && <p className="mt-1 text-sm font-medium text-clay-dark">{t(c.stockLimit, { n: l.stock })}</p>}
                  <div className="mt-3 flex items-center gap-4">
                    <QuantityControl itemId={l.id} quantity={l.quantity} max={Math.max(l.stock, 1)} label={c.qty} />
                    <RemoveButton itemId={l.id} label={c.remove} />
                  </div>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <p className={`text-lg font-semibold ${l.price.discount ? "text-clay-dark" : ""}`}>{money(l.lineTotal)}</p>
                  {l.price.discount > 0 && <del className="text-sm text-muted">{money(l.lineBase)}</del>}
                  <p className="text-xs text-muted">{money(l.price.final)} × {l.quantity}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Итог */}
        <aside className="h-fit rounded-studio border border-line bg-paper p-6 lg:sticky lg:top-28">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted">{c.subtotal} ({cart.count} {dict.common.pieces})</dt><dd>{money(cart.subtotal)}</dd></div>
            {cart.discountTotal > 0 && <div className="flex justify-between text-clay-dark"><dt>{c.discount}</dt><dd>−{money(cart.discountTotal)}</dd></div>}
            {cart.promo && <div className="flex justify-between text-clay-dark"><dt>{c.promo} {cart.promo.code}</dt><dd>−{money(cart.promo.amount)}</dd></div>}
            {cart.bonus && cart.bonus.spend > 0 && <div className="flex justify-between text-clay-dark"><dt>{c.bonus}</dt><dd>−{money(cart.bonus.spend)}</dd></div>}
          </dl>
          <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
            <span className="font-semibold">{c.total}</span>
            <strong className="text-2xl">{money(cart.payTotal)}</strong>
          </div>

          {/* Баллы: для вошедшего — списание и будущий кешбэк, для гостя — приглашение войти */}
          <div className="mt-5">
            {cart.bonus ? (
              <>
                <BonusControl
                  spend={cart.bonus.spend} max={cart.bonus.max}
                  labels={{ useBonus: c.useBonus, available: t(c.bonusAvailable, { n: formatNumber(cart.bonus.balance, lang), max: formatNumber(cart.bonus.max, lang) }), spendText: t(c.bonusSpend, { n: formatNumber(cart.bonus.spend, lang) }) }}
                />
                {cart.bonus.earn > 0 && <p className="mt-2 text-sm text-olive-dark">{t(c.willEarn, { n: formatNumber(cart.bonus.earn, lang) })}{cart.bonus.levelName && ` · ${cart.bonus.levelName} ${cart.bonus.percent}%`}</p>}
              </>
            ) : (
              <Link href={`/${lang}/loyalty`} className="flex items-center gap-2 rounded-xl bg-gold/10 p-3 text-sm hover:bg-gold/20"><Coins size={16} className="text-gold" /> {c.bonusLogin}</Link>
            )}
          </div>

          <div className="mt-5">
            <PromoForm
              lang={lang}
              applied={cart.promo ? { code: cart.promo.code, name: cart.promo.name } : null}
              pendingCode={cart.promo ? null : cart.promoCode}
              pendingError={cart.promoError ? promoErrorText(dict, cart.promoError, lang) : null}
              labels={{ promo: c.promo, promoApply: c.promoApply, promoRemove: c.promoRemove, promoApplied: c.promoApplied }}
            />
          </div>

          <div className="mt-5 rounded-xl bg-pearl p-4 text-sm">
            <p className="flex items-center gap-2"><Truck size={16} className="text-clay" /> {leftForFree > 0 ? t(c.freeDeliveryLeft, { sum: money(leftForFree) }) : c.freeDelivery}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-olive" style={{ width: `${progress}%` }} /></div>
          </div>

          {cart.hasStockProblem && <p className="mt-4 text-sm text-clay-dark">{dict.checkout.errStock}</p>}
          {cart.hasStockProblem ? (
            <span className="btn-primary mt-5 w-full cursor-not-allowed opacity-50">{c.checkout}</span>
          ) : (
            <Link href={`/${lang}/checkout`} className="btn-primary mt-5 w-full">{c.checkout}</Link>
          )}
          <Link href={`/${lang}/catalog`} className="mt-3 block text-center text-sm text-muted hover:text-ink">{dict.checkout.continue}</Link>
        </aside>
      </div>
    </section>
  );
}

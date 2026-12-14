// Оформление заказа. Пустая корзина или нехватка остатков — возврат в корзину.
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { INTL_LOCALE, isLocale } from "@/i18n/config";
import { checkoutErrors, formatPrice, getDictionary } from "@/i18n";
import { getDeliveryRates, loadCart } from "@/lib/cart";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { formatPhone } from "@/lib/validation";

export async function generateMetadata({ params }: PageProps<"/[lang]/checkout">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: (await getDictionary(lang)).checkout.title, robots: { index: false } };
}

export default async function CheckoutPage({ params }: PageProps<"/[lang]/checkout">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, cart, rates] = await Promise.all([getDictionary(lang), loadCart(lang), getDeliveryRates()]);
  if (!cart || cart.lines.length === 0 || cart.hasStockProblem) redirect(`/${lang}/cart`);
  // Вошедшему пользователю подставляем контакты и основной адрес
  const user = await getCurrentUser();
  const address = user ? await prisma.address.findFirst({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }) : null;

  const cur = dict.common.currency;
  const money = (n: number) => formatPrice(n, lang, cur);
  const { checkout: co, cart: c } = dict;

  return (
    <section className="container-page py-8">
      <Breadcrumbs items={[{ href: `/${lang}`, label: dict.common.home }, { href: `/${lang}/cart`, label: c.title }, { label: co.title }]} />
      <h1 className="mt-4 font-display text-5xl">{co.title}</h1>
      <div className="mt-8">
        <CheckoutForm
          lang={lang}
          rates={rates}
          itemsTotal={cart.goodsTotal}
          subtotalText={money(cart.subtotal)}
          discountText={cart.discountTotal > 0 ? money(cart.discountTotal) : null}
          promoText={cart.promo ? { label: `${c.promo} ${cart.promo.code}`, amount: money(cart.promo.amount) } : null}
          bonusSpent={cart.bonus?.spend ?? 0}
          count={cart.count}
          lines={cart.lines.map((l) => ({ id: l.id, name: l.name, variantLabel: l.variantLabel, quantity: l.quantity, lineTotalText: money(l.lineTotal) }))}
          defaults={{
            name: user?.name, phone: user ? formatPhone(user.phone) : undefined, email: user?.email ?? undefined,
            city: address?.city, address: address ? [address.street, address.apartment].filter(Boolean).join(", ") : undefined,
          }}
          intl={INTL_LOCALE[lang]}
          currency={cur}
          errors={checkoutErrors(dict)}
          labels={{
            contacts: co.contacts, name: co.name, phone: co.phone, email: co.email, deliveryTitle: co.deliveryTitle,
            PICKUP: co.PICKUP, COURIER: co.COURIER, EXPRESS: co.EXPRESS, REGION: co.REGION, free: co.free, city: co.city, address: co.address, comment: co.comment,
            paymentTitle: co.paymentTitle, paymentNote: co.paymentNote, CASH: co.CASH, CARD: co.CARD, CLICK: co.CLICK, BANK_TRANSFER: co.BANK_TRANSFER,
            consent: co.consent, submit: co.submit, summary: co.summary,
            subtotal: c.subtotal, discount: c.discount, delivery: c.delivery, total: c.total, pieces: dict.common.pieces, bonus: c.bonus,
          }}
        />
      </div>
    </section>
  );
}

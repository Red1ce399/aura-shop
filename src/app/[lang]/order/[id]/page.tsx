// Страница «Заказ оформлен». Гость видит только заказы, оформленные из этого браузера (cookie);
// на этапе 7 сюда добавится доступ владельцу заказа из личного кабинета.
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { formatDate, formatPrice, getDictionary, t } from "@/i18n";
import { prisma } from "@/lib/db";
import { ORDERS_COOKIE } from "@/lib/orders";
import { getCurrentUser } from "@/lib/session";
import { formatPhone } from "@/lib/validation";

export async function generateMetadata({ params }: PageProps<"/[lang]/order/[id]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: (await getDictionary(lang)).checkout.successTitle, robots: { index: false } };
}

export default async function OrderPage({ params }: PageProps<"/[lang]/order/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();

  // Доступ: заказ оформлен из этого браузера (cookie) или принадлежит вошедшему пользователю
  const [store, user] = await Promise.all([cookies(), getCurrentUser()]);
  const mine = (store.get(ORDERS_COOKIE)?.value ?? "").split(".");
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true, discounts: { include: { discount: { select: { code: true } } } } } });
  if (!order || !(mine.includes(id) || (user && order.userId === user.id))) notFound();

  const dict = await getDictionary(lang);
  const money = (n: number) => formatPrice(n, lang, dict.common.currency);
  const co = dict.checkout;
  // «Заказ оформлен!» — только для свежего нового заказа; иначе обычная карточка заказа
  const justPlaced = order.status === "NEW" && Date.now() - order.createdAt.getTime() < 60 * 60 * 1000;
  // Скидку делим на акции и промокод (у промокода в Discount заполнен code)
  const promoAmount = order.discounts.filter((d) => d.discount.code).reduce((s, d) => s + d.amount, 0);
  const autoDiscount = order.discountTotal - promoAmount;

  return (
    <section className="container-page max-w-3xl py-12">
      {justPlaced ? (
        <div className="text-center">
          <CheckCircle2 size={56} strokeWidth={1.3} className="mx-auto text-olive" />
          <h1 className="mt-5 font-display text-5xl">{co.successTitle}</h1>
          <p className="mt-3 text-lg">{t(co.successText, { n: order.number })}</p>
          <p className="mt-1 text-sm text-muted">{co.successAccount}</p>
        </div>
      ) : (
        <div>
          {user && order.userId === user.id && <Link href={`/${lang}/account/orders`} className="text-sm text-muted hover:text-ink">← {dict.account.orders}</Link>}
          <h1 className="mt-2 font-display text-5xl">{dict.account.order} {order.number}</h1>
        </div>
      )}

      <div className="mt-10 rounded-studio border border-line bg-paper p-6">
        <div className="flex flex-wrap justify-between gap-3 text-sm">
          <span><span className="text-muted">{dict.account.order}:</span> <strong>{order.number}</strong></span>
          <span><span className="text-muted">{dict.account.date}:</span> {formatDate(order.createdAt, lang, true)}</span>
          <span><span className="text-muted">{dict.account.status}:</span> {dict.orderStatus[order.status]}</span>
        </div>

        <ul className="mt-5 divide-y divide-line border-y border-line text-sm">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 py-3">
              <span>{i.name}, {i.variantLabel} × {i.quantity}{i.tintColor && <span className="text-muted"> · {i.tintColor}</span>}</span>
              <span className="shrink-0 font-medium">{money(i.total)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-muted">{dict.cart.subtotal}</dt><dd>{money(order.subtotal)}</dd></div>
          {autoDiscount > 0 && <div className="flex justify-between text-clay-dark"><dt>{dict.cart.discount}</dt><dd>−{money(autoDiscount)}</dd></div>}
          {promoAmount > 0 && <div className="flex justify-between text-clay-dark"><dt>{dict.cart.promo} {order.promoCode}</dt><dd>−{money(promoAmount)}</dd></div>}
          {order.bonusSpent > 0 && <div className="flex justify-between text-clay-dark"><dt>{dict.cart.bonus}</dt><dd>−{money(order.bonusSpent)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">{dict.cart.delivery} · {co[order.deliveryMethod]}</dt><dd>{order.deliveryCost ? money(order.deliveryCost) : co.free}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-base"><dt className="font-semibold">{dict.cart.total}</dt><dd className="text-xl font-semibold">{money(order.total)}</dd></div>
        </dl>

        <div className="mt-5 grid gap-1 rounded-xl bg-pearl p-4 text-sm">
          <p>{order.customerName}, {formatPhone(order.customerPhone)}{order.customerEmail && `, ${order.customerEmail}`}</p>
          {order.address && <p className="text-muted">{[order.city, order.address].filter(Boolean).join(", ")}</p>}
          <p className="text-muted">{co.paymentTitle}: {co[order.paymentMethod]}</p>
        </div>
      </div>

      <div className="mt-8 text-center">
        <Link href={`/${lang}/catalog`} className="btn-primary inline-flex">{co.continue}</Link>
      </div>
    </section>
  );
}

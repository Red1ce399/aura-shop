// Карточка заказа: состав, суммы, клиент, управление статусом и оплатой, история
import Link from "next/link";
import { notFound } from "next/navigation";
import type { OrderStatus, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime, DELIVERY_METHOD, money, num, ORDER_STATUS, ORDER_STATUS_CLS, PAYMENT_METHOD, PAYMENT_STATUS } from "@/lib/admin/format";
import { Badge, Card, PageHeader, Table } from "@/components/admin/ui";
import { NoteForm, PaymentForm, StatusForm } from "@/components/admin/OrderControls";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { include: { product: { select: { slug: true } } } },
      discounts: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
      user: { select: { id: true, name: true, phone: true, loyaltyLevel: { select: { name: true } } } },
    },
  });
  if (!order) notFound();

  const promo = order.discounts.find((d) => d.name.startsWith("Промокод") || (order.promoCode && d.name.includes(order.promoCode)));
  const promoAmount = promo?.amount ?? 0;
  const actionDiscount = order.discountTotal - promoAmount;
  const rows: [string, string, string?][] = [
    ["Сумма по базовым ценам", money(order.subtotal)],
    ...(actionDiscount > 0 ? [["Скидки по акциям", `−${money(actionDiscount)}`, "text-clay-dark"] as [string, string, string]] : []),
    ...(promoAmount > 0 ? [[`Промокод ${order.promoCode ?? ""}`, `−${money(promoAmount)}`, "text-clay-dark"] as [string, string, string]] : []),
    ...(order.bonusSpent > 0 ? [["Оплачено баллами", `−${money(order.bonusSpent)}`, "text-clay-dark"] as [string, string, string]] : []),
    ["Доставка", order.deliveryCost ? money(order.deliveryCost) : "Бесплатно"],
  ];

  return (
    <div>
      <PageHeader
        title={`Заказ ${order.number}`}
        subtitle={`${dateTime(order.createdAt)}${order.isOneClick ? " · в 1 клик" : ""} · язык ${order.locale}`}
        back={{ href: "/admin/orders", label: "Все заказы" }}
        actions={<Badge className={ORDER_STATUS_CLS[order.status]}>{ORDER_STATUS[order.status]}</Badge>}
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-5">
          <Card title="Состав заказа">
            <Table head={["Товар", "Артикул", { label: "Цена", className: "text-right" }, { label: "Кол-во", className: "text-right" }, { label: "Сумма", className: "text-right" }]} minWidth={620}>
              {order.items.map((it) => (
                <tr key={it.id}>
                  <td className="px-4 py-3">
                    {it.product ? <Link href={`/ru/product/${it.product.slug}`} target="_blank" className="font-medium hover:text-clay">{it.name}</Link> : <span className="font-medium">{it.name}</span>}
                    <span className="block text-xs text-muted">{it.variantLabel}{it.tintColor ? ` · колеровка: ${it.tintColor}` : ""}</span>
                  </td>
                  <td className="px-4 py-3 text-muted">{it.sku}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {money(it.price)}
                    {it.basePrice > it.price && <span className="block text-xs text-muted line-through">{money(it.basePrice)}</span>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{it.quantity}</td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums">{money(it.total)}</td>
                </tr>
              ))}
            </Table>
            <dl className="mt-4 ml-auto max-w-sm space-y-1.5 text-sm">
              {rows.map(([k, v, cls]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className={`tabular-nums ${cls ?? ""}`}>{v}</dd></div>
              ))}
              <div className="flex justify-between gap-4 border-t border-line pt-2 text-base font-semibold"><dt>Итого</dt><dd className="tabular-nums">{money(order.total)}</dd></div>
              {order.bonusEarned > 0 && <div className="flex justify-between gap-4 text-olive-dark"><dt>Начислено баллов</dt><dd className="tabular-nums">+{num(order.bonusEarned)}</dd></div>}
            </dl>
            {order.discounts.length > 0 && (
              <p className="mt-3 text-xs text-muted">Применено: {order.discounts.map((d) => `${d.name} (−${money(d.amount)})`).join(", ")}</p>
            )}
          </Card>

          <Card title="История статусов">
            {order.statusHistory.length === 0 ? <p className="text-sm text-muted">Статус ещё не менялся.</p> : (
              <ol className="space-y-3">
                {order.statusHistory.map((h) => (
                  <li key={h.id} className="flex gap-3 text-sm">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-clay" aria-hidden />
                    <div>
                      <Badge className={ORDER_STATUS_CLS[h.status]}>{ORDER_STATUS[h.status]}</Badge>
                      <span className="ml-2 text-muted">{dateTime(h.createdAt)}{h.changedBy ? ` · ${h.changedBy}` : ""}</span>
                      {h.comment && <p className="mt-1">{h.comment}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>

        <div className="min-w-0 space-y-5">
          <Card title="Статус заказа">
            <StatusForm
              id={order.id}
              current={order.status}
              locked={order.status === "CANCELLED"}
              options={(Object.keys(ORDER_STATUS) as OrderStatus[]).map((s) => ({ value: s, label: ORDER_STATUS[s] }))}
            />
          </Card>

          <Card title="Оплата">
            <p className="mb-3 text-sm">Способ: <b>{PAYMENT_METHOD[order.paymentMethod]}</b></p>
            <PaymentForm id={order.id} current={order.paymentStatus} options={(Object.keys(PAYMENT_STATUS) as PaymentStatus[]).map((s) => ({ value: s, label: PAYMENT_STATUS[s] }))} />
          </Card>

          <Card title="Клиент">
            <dl className="space-y-1.5 text-sm">
              <div><dt className="text-muted">Имя</dt><dd>{order.customerName}</dd></div>
              <div><dt className="text-muted">Телефон</dt><dd><a href={`tel:${order.customerPhone}`} className="hover:text-clay">{order.customerPhone}</a></dd></div>
              {order.customerEmail && <div><dt className="text-muted">Email</dt><dd>{order.customerEmail}</dd></div>}
              <div><dt className="text-muted">Доставка</dt><dd>{DELIVERY_METHOD[order.deliveryMethod]}{order.city ? `, ${order.city}` : ""}{order.address ? `, ${order.address}` : ""}</dd></div>
              {order.comment && <div><dt className="text-muted">Комментарий клиента</dt><dd>{order.comment}</dd></div>}
            </dl>
            {order.user ? (
              <Link href={`/admin/customers/${order.user.id}`} className="mt-3 inline-block text-sm text-clay hover:underline">Профиль клиента · {order.user.loyaltyLevel?.name ?? "без уровня"} →</Link>
            ) : (
              <p className="mt-3 text-xs text-muted">Гостевой заказ</p>
            )}
          </Card>

          <Card title="Заметка менеджера">
            <NoteForm id={order.id} note={order.managerNote ?? ""} />
          </Card>
        </div>
      </div>
    </div>
  );
}

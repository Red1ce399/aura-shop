// Обзор: показатели за 30 дней, выручка по дням, что требует внимания, последние заказы, топ товаров
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime, money, num, plural, ORDER_STATUS, ORDER_STATUS_CLS } from "@/lib/admin/format";
import { Badge, Card, PageHeader, Stat, Table } from "@/components/admin/ui";
import { RevenueChart } from "@/components/admin/RevenueChart";

export const metadata = { title: "Обзор — админ-панель" };

const DAY = 86_400_000;
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireStaff();
  const { denied } = await searchParams;
  const since30 = new Date(Date.now() - 30 * DAY);
  const start14 = new Date(); start14.setHours(0, 0, 0, 0); start14.setTime(start14.getTime() - 13 * DAY);
  const paid = { status: { not: "CANCELLED" as const } };

  const [agg30, newOrders, customers, newCustomers, lowStock, pendingReviews, newRequests, orders14, recent, top] = await Promise.all([
    prisma.order.aggregate({ where: { ...paid, createdAt: { gte: since30 } }, _sum: { total: true }, _count: true }),
    prisma.order.count({ where: { status: "NEW" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.user.count({ where: { role: "CUSTOMER", createdAt: { gte: since30 } } }),
    prisma.productVariant.count({ where: { stock: { lt: 5 }, product: { status: "ACTIVE" } } }),
    prisma.review.count({ where: { isApproved: false } }),
    prisma.callbackRequest.count({ where: { status: "NEW" } }),
    prisma.order.findMany({ where: { ...paid, createdAt: { gte: start14 } }, select: { createdAt: true, total: true } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.orderItem.groupBy({ by: ["name"], where: { order: { ...paid, createdAt: { gte: since30 } } }, _sum: { quantity: true, total: true }, orderBy: { _sum: { total: "desc" } }, take: 5 }),
  ]);

  // Выручка по дням за 14 дней (включая дни без заказов)
  const byDay = new Map<string, number>();
  for (const o of orders14) byDay.set(dayKey(o.createdAt), (byDay.get(dayKey(o.createdAt)) ?? 0) + o.total);
  const chart = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(start14.getTime() + i * DAY);
    return {
      label: String(d.getDate()),
      full: new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" }).format(d),
      value: byDay.get(dayKey(d)) ?? 0,
    };
  });

  const revenue = agg30._sum.total ?? 0;
  const count = agg30._count;

  return (
    <div className="space-y-6">
      <PageHeader title={`Добрый день, ${user.name.split(" ")[0]}`} subtitle="Показатели за последние 30 дней, без отменённых заказов" />
      {denied && <p className="rounded-xl bg-clay/10 p-3 text-sm text-clay-dark">Этот раздел доступен только администратору.</p>}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Выручка" value={money(revenue)} hint={`${num(count)} ${plural(count, "заказ", "заказа", "заказов")}`} />
        <Stat label="Средний чек" value={money(count ? Math.round(revenue / count) : 0)} />
        <Stat label="Новые заказы" value={num(newOrders)} hint="ждут подтверждения" href="/admin/orders?status=NEW" />
        <Stat label="Клиенты" value={num(customers)} hint={`+${num(newCustomers)} за 30 дней`} href="/admin/customers" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card title="Выручка по дням, последние 14 дней">
          <RevenueChart data={chart} />
        </Card>
        <Card title="Требует внимания">
          <ul className="space-y-2 text-sm">
            {[
              { href: "/admin/orders?status=NEW", label: "Новые заказы", n: newOrders },
              { href: "/admin/reviews", label: "Отзывы на модерации", n: pendingReviews },
              { href: "/admin/requests", label: "Заявки на звонок", n: newRequests },
              ...(user.role === "ADMIN" ? [{ href: "/admin/products?stock=low", label: "Фасовки с остатком меньше 5", n: lowStock }] : []),
            ].map((x) => (
              <li key={x.href}>
                <Link href={x.href} className="flex items-center justify-between rounded-xl px-3 py-2.5 transition hover:bg-pearl">
                  <span>{x.label}</span>
                  <span className={`min-w-8 rounded-full px-2 py-0.5 text-center text-xs font-semibold ${x.n ? "bg-clay text-white" : "bg-line text-muted"}`}>{x.n}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0">
          <div className="mb-3 flex items-end justify-between"><h2 className="text-lg font-semibold">Последние заказы</h2><Link href="/admin/orders" className="text-sm text-muted hover:text-ink">Все заказы →</Link></div>
          <Table head={["Номер", "Дата", "Клиент", "Статус", { label: "Сумма", className: "text-right" }]} minWidth={560}>
            {recent.map((o) => (
              <tr key={o.id} className="hover:bg-pearl/60">
                <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="font-semibold hover:text-clay">{o.number}</Link>{o.isOneClick && <span className="ml-2 text-xs text-muted">1 клик</span>}</td>
                <td className="px-4 py-3 text-muted">{dateTime(o.createdAt)}</td>
                <td className="px-4 py-3">{o.customerName}</td>
                <td className="px-4 py-3"><Badge className={ORDER_STATUS_CLS[o.status]}>{ORDER_STATUS[o.status]}</Badge></td>
                <td className="px-4 py-3 text-right font-medium tabular-nums">{money(o.total)}</td>
              </tr>
            ))}
          </Table>
        </div>
        <Card title="Топ товаров за 30 дней">
          {top.length === 0 ? <p className="text-sm text-muted">Продаж пока нет</p> : (
            <ol className="space-y-3 text-sm">
              {top.map((t, i) => (
                <li key={t.name} className="flex items-baseline gap-3">
                  <span className="w-4 text-muted">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate">{t.name}</span>
                  <span className="text-muted">{num(t._sum.quantity ?? 0)} шт</span>
                  <span className="w-32 text-right font-medium tabular-nums">{money(t._sum.total ?? 0)}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}

// Список заказов: фильтр по статусу, поиск по номеру/телефону/имени, постранично
import Link from "next/link";
import type { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime, DELIVERY_METHOD, money, ORDER_STATUS, ORDER_STATUS_CLS, PAYMENT_STATUS } from "@/lib/admin/format";
import { Badge, Empty, PageHeader, Table } from "@/components/admin/ui";

export const metadata = { title: "Заказы — админ-панель" };
const PER = 30;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  await requireStaff();
  const sp = await searchParams;
  const status = sp.status && sp.status in ORDER_STATUS ? (sp.status as OrderStatus) : undefined;
  const q = (sp.q ?? "").trim();
  const page = Math.max(1, Number(sp.page) || 1);
  const digits = q.replace(/\D/g, "");

  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(q
      ? { OR: [{ number: { contains: q.toUpperCase(), mode: "insensitive" } }, { customerName: { contains: q, mode: "insensitive" } }, ...(digits.length >= 4 ? [{ customerPhone: { contains: digits } }] : [])] }
      : {}),
  };
  const [orders, total, counts] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER }),
    prisma.order.count({ where }),
    prisma.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER));
  const countOf = (s: OrderStatus) => counts.find((c) => c.status === s)?._count ?? 0;
  const link = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ status, q: q || undefined, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/admin/orders${p.size ? `?${p}` : ""}`;
  };

  return (
    <div>
      <PageHeader title="Заказы" subtitle={`Найдено: ${total}`} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link href={link({ status: undefined, page: undefined })} className={`rounded-full border px-3 py-1.5 text-sm ${!status ? "border-ink bg-ink text-white" : "border-line bg-paper hover:border-ink"}`}>Все</Link>
        {(Object.keys(ORDER_STATUS) as OrderStatus[]).map((s) => (
          <Link key={s} href={link({ status: s, page: undefined })} className={`rounded-full border px-3 py-1.5 text-sm ${status === s ? "border-ink bg-ink text-white" : "border-line bg-paper hover:border-ink"}`}>
            {ORDER_STATUS[s]} <span className="opacity-60">{countOf(s)}</span>
          </Link>
        ))}
        <form className="ml-auto flex gap-2" action="/admin/orders">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Номер, телефон или имя" className="field w-64 py-2" />
          <button className="btn-secondary px-4 py-2 text-sm">Найти</button>
        </form>
      </div>

      {orders.length === 0 ? <Empty>Заказов не найдено</Empty> : (
        <Table head={["Номер", "Дата", "Клиент", "Доставка", "Оплата", "Статус", { label: "Сумма", className: "text-right" }]} minWidth={900}>
          {orders.map((o) => (
            <tr key={o.id} className="hover:bg-pearl/60">
              <td className="px-4 py-3">
                <Link href={`/admin/orders/${o.id}`} className="font-semibold hover:text-clay">{o.number}</Link>
                {o.isOneClick && <span className="ml-2 rounded bg-gold/20 px-1.5 text-[11px]">1 клик</span>}
              </td>
              <td className="px-4 py-3 text-muted">{dateTime(o.createdAt)}</td>
              <td className="px-4 py-3">{o.customerName}<span className="block text-xs text-muted">{o.customerPhone}</span></td>
              <td className="px-4 py-3">{DELIVERY_METHOD[o.deliveryMethod]}</td>
              <td className="px-4 py-3"><span className={o.paymentStatus === "PAID" ? "text-olive-dark" : "text-muted"}>{PAYMENT_STATUS[o.paymentStatus]}</span></td>
              <td className="px-4 py-3"><Badge className={ORDER_STATUS_CLS[o.status]}>{ORDER_STATUS[o.status]}</Badge></td>
              <td className="px-4 py-3 text-right font-medium tabular-nums">{money(o.total)}</td>
            </tr>
          ))}
        </Table>
      )}

      {pages > 1 && (
        <div className="mt-4 flex justify-center gap-1">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={link({ page: n > 1 ? String(n) : undefined })} className={`grid h-9 w-9 place-items-center rounded-full text-sm ${n === page ? "bg-ink text-white" : "hover:bg-paper"}`}>{n}</Link>
          ))}
        </div>
      )}
    </div>
  );
}

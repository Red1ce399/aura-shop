// Карточка клиента: данные, отметки, баллы (корректировка — только ADMIN), заказы, адреса
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { date, dateTime, money, num, ORDER_STATUS, ORDER_STATUS_CLS } from "@/lib/admin/format";
import { adjustPointsAction, saveCustomerFlagsAction } from "@/lib/actions/admin/customers";
import { AdminForm } from "@/components/admin/AdminForm";
import { Badge, Card, Field, PageHeader, Table } from "@/components/admin/ui";

const ENTRY = { EARNED: "Начислено", SPENT: "Списано", EXPIRED: "Сгорело", ADJUSTMENT: "Корректировка", REFUNDED: "Возврат" } as const;

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff();
  const { id } = await params;
  const u = await prisma.user.findUnique({
    where: { id },
    include: {
      loyaltyLevel: true,
      orders: { orderBy: { createdAt: "desc" }, take: 20 },
      loyaltyEntries: { orderBy: { createdAt: "desc" }, take: 20 },
      addresses: { orderBy: { isDefault: "desc" } },
      _count: { select: { orders: true, reviews: true, favorites: true } },
    },
  });
  if (!u || u.role !== "CUSTOMER") notFound();

  return (
    <div>
      <PageHeader
        title={u.name}
        subtitle={`${u.phone}${u.email ? ` · ${u.email}` : ""} · с ${date(u.createdAt)}`}
        back={{ href: "/admin/customers", label: "Все клиенты" }}
        actions={<div className="flex gap-2">{u.isWholesale && <Badge className="bg-olive-pale text-olive-dark">Опт</Badge>}{u.isBlocked && <Badge className="bg-clay-pale text-clay-dark">Заблокирован</Badge>}</div>}
      />

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-5">
          <Card title={`Заказы (${u._count.orders})`}>
            {u.orders.length === 0 ? <p className="text-sm text-muted">Заказов нет.</p> : (
              <Table head={["Номер", "Дата", "Статус", { label: "Сумма", className: "text-right" }]} minWidth={520}>
                {u.orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-2.5"><Link href={`/admin/orders/${o.id}`} className="font-medium hover:text-clay">{o.number}</Link></td>
                    <td className="px-4 py-2.5 text-muted">{dateTime(o.createdAt)}</td>
                    <td className="px-4 py-2.5"><Badge className={ORDER_STATUS_CLS[o.status]}>{ORDER_STATUS[o.status]}</Badge></td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{money(o.total)}</td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>

          <Card title="История баллов">
            {u.loyaltyEntries.length === 0 ? <p className="text-sm text-muted">Движений нет.</p> : (
              <ul className="divide-y divide-line text-sm">
                {u.loyaltyEntries.map((e) => (
                  <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <span>{ENTRY[e.type]} · {e.description}<span className="block text-xs text-muted">{dateTime(e.createdAt)}{e.expiresAt && e.amount > 0 ? ` · сгорят ${date(e.expiresAt)}` : ""}</span></span>
                    <b className={`tabular-nums ${e.amount > 0 ? "text-olive-dark" : "text-clay-dark"}`}>{e.amount > 0 ? "+" : ""}{num(e.amount)}</b>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="min-w-0 space-y-5">
          <Card title="Лояльность">
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Уровень</dt><dd>{u.loyaltyLevel ? `${u.loyaltyLevel.name} · ${u.loyaltyLevel.cashbackPercent}%` : "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Баланс</dt><dd className="font-semibold tabular-nums">{num(u.loyaltyBalance)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Сумма покупок</dt><dd className="tabular-nums">{money(u.lifetimeSpend)}</dd></div>
            </dl>
            {staff.role === "ADMIN" ? (
              <AdminForm action={adjustPointsAction} submit="Провести" buttonClassName="btn-secondary px-4 py-2 text-sm" resetOnSuccess className="mt-4 border-t border-line pt-4">
                <input type="hidden" name="id" value={u.id} />
                <div className="space-y-3">
                  <Field label="Корректировка баллов" hint="Плюс — начислить, минус — списать"><input name="amount" type="number" placeholder="5000 или −2000" required className="field py-2" /></Field>
                  <Field label="Причина" hint="Клиент увидит её в истории"><input name="reason" required placeholder="Компенсация за задержку доставки" className="field py-2" /></Field>
                </div>
              </AdminForm>
            ) : <p className="mt-4 text-xs text-muted">Корректировать баллы может только администратор.</p>}
          </Card>

          <Card title="Отметки">
            <AdminForm action={saveCustomerFlagsAction} buttonClassName="btn-secondary px-4 py-2 text-sm">
              <input type="hidden" name="id" value={u.id} />
              <div className="space-y-2 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" name="isWholesale" defaultChecked={u.isWholesale} /> Оптовый клиент (скидка опта на все товары)</label>
                <label className="flex items-center gap-2"><input type="checkbox" name="isBlocked" defaultChecked={u.isBlocked} /> Заблокирован (вход запрещён, сеансы завершаются)</label>
              </div>
            </AdminForm>
          </Card>

          <Card title="Адреса">
            {u.addresses.length === 0 ? <p className="text-sm text-muted">Не добавлены.</p> : (
              <ul className="space-y-2 text-sm">
                {u.addresses.map((a) => <li key={a.id}>{a.city}, {a.street}{a.apartment ? `, кв. ${a.apartment}` : ""}{a.isDefault && <span className="ml-1 text-xs text-muted">(основной)</span>}</li>)}
              </ul>
            )}
            <p className="mt-3 text-xs text-muted">Отзывов: {u._count.reviews} · в избранном: {u._count.favorites} · согласие на обработку ПДн: {u.consentAt ? `${date(u.consentAt)} (версия ${u.consentVersion ?? "—"})` : "нет данных"}</p>
          </Card>
        </div>
      </div>
    </div>
  );
}

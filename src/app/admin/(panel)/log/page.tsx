// Журнал действий сотрудников: фильтр по типу действия, разделу и сотруднику
import Link from "next/link";
import type { AdminAction, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime } from "@/lib/admin/format";
import { Empty, PageHeader, Table } from "@/components/admin/ui";

export const metadata = { title: "Журнал — админ-панель" };
const PER = 50;

const ACTION: Record<AdminAction, string> = {
  CREATE: "Создание", UPDATE: "Изменение", DELETE: "Удаление", PUBLISH: "Публикация", UNPUBLISH: "Снятие",
  PRICE_CHANGE: "Цена", STOCK_CHANGE: "Остаток", STATUS_CHANGE: "Статус", LOYALTY_ADJUST: "Баллы",
};
const ENTITY: Record<string, string> = {
  Order: "Заказ", Product: "Товар", ProductVariant: "Фасовка", Category: "Категория", Brand: "Бренд", Discount: "Скидка",
  LoyaltyLevel: "Уровень", User: "Клиент", Review: "Отзыв", CallbackRequest: "Заявка", Page: "Страница", Setting: "Настройки",
};
// Ссылка на объект записи, если у него есть своя страница
const entityHref = (entity: string, id: string) =>
  ({ Order: `/admin/orders/${id}`, Product: `/admin/products/${id}`, Discount: `/admin/discounts/${id}`, User: `/admin/customers/${id}`, Page: `/admin/content/${id}` } as Record<string, string>)[entity];

export default async function LogPage({ searchParams }: { searchParams: Promise<{ action?: string; entity?: string; user?: string; page?: string }> }) {
  await requireStaff(["ADMIN"]);
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where: Prisma.AdminLogWhereInput = {
    ...(sp.action && sp.action in ACTION ? { action: sp.action as AdminAction } : {}),
    ...(sp.entity ? { entity: sp.entity } : {}),
    ...(sp.user ? { userId: sp.user } : {}),
  };
  const [rows, total, staff] = await Promise.all([
    prisma.adminLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER, include: { user: { select: { name: true } } } }),
    prisma.adminLog.count({ where }),
    prisma.user.findMany({ where: { role: { in: ["ADMIN", "MANAGER"] } }, select: { id: true, name: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER));

  return (
    <div>
      <PageHeader title="Журнал действий" subtitle={`Записей: ${total}`} />
      <form className="mb-4 flex flex-wrap gap-2" action="/admin/log">
        <select name="action" defaultValue={sp.action ?? ""} className="field w-44 py-2" aria-label="Действие">
          <option value="">Все действия</option>
          {(Object.keys(ACTION) as AdminAction[]).map((a) => <option key={a} value={a}>{ACTION[a]}</option>)}
        </select>
        <select name="entity" defaultValue={sp.entity ?? ""} className="field w-44 py-2" aria-label="Раздел">
          <option value="">Все разделы</option>
          {Object.entries(ENTITY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select name="user" defaultValue={sp.user ?? ""} className="field w-48 py-2" aria-label="Сотрудник">
          <option value="">Все сотрудники</option>
          {staff.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <button className="btn-secondary px-4 py-2 text-sm">Показать</button>
      </form>

      {rows.length === 0 ? <Empty>Записей нет</Empty> : (
        <Table head={["Время", "Сотрудник", "Действие", "Раздел", "Описание"]} minWidth={900}>
          {rows.map((r) => {
            const href = entityHref(r.entity, r.entityId);
            return (
              <tr key={r.id} className="align-top">
                <td className="whitespace-nowrap px-4 py-3 text-muted">{dateTime(r.createdAt)}</td>
                <td className="px-4 py-3">{r.user.name}</td>
                <td className="px-4 py-3">{ACTION[r.action]}</td>
                <td className="px-4 py-3">{ENTITY[r.entity] ?? r.entity}</td>
                <td className="px-4 py-3">{href ? <Link href={href} className="hover:text-clay">{r.summary}</Link> : r.summary}</td>
              </tr>
            );
          })}
        </Table>
      )}
      {pages > 1 && (
        <div className="mt-4 flex flex-wrap justify-center gap-1">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => {
            const p = new URLSearchParams(Object.entries({ action: sp.action, entity: sp.entity, user: sp.user, page: n > 1 ? String(n) : undefined }).filter(([, v]) => v) as [string, string][]);
            return <Link key={n} href={`/admin/log${p.size ? `?${p}` : ""}`} className={`grid h-9 w-9 place-items-center rounded-full text-sm ${n === page ? "bg-ink text-white" : "hover:bg-paper"}`}>{n}</Link>;
          })}
        </div>
      )}
    </div>
  );
}

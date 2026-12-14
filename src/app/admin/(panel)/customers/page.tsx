// Клиенты: поиск, фильтры «оптовики» и «заблокированные»
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { date, money, num } from "@/lib/admin/format";
import { Badge, Empty, PageHeader, Table, Tabs } from "@/components/admin/ui";

export const metadata = { title: "Клиенты — админ-панель" };
const PER = 40;

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; f?: string; page?: string }> }) {
  await requireStaff();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const digits = q.replace(/\D/g, "");
  const page = Math.max(1, Number(sp.page) || 1);
  const base: Prisma.UserWhereInput = { role: "CUSTOMER" };
  const where: Prisma.UserWhereInput = {
    ...base,
    ...(sp.f === "wholesale" ? { isWholesale: true } : sp.f === "blocked" ? { isBlocked: true } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, ...(digits.length >= 4 ? [{ phone: { contains: digits } }] : [])] } : {}),
  };
  const [users, total, counts] = await Promise.all([
    prisma.user.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER, include: { loyaltyLevel: { select: { name: true, color: true } }, _count: { select: { orders: true } } } }),
    prisma.user.count({ where }),
    Promise.all([prisma.user.count({ where: base }), prisma.user.count({ where: { ...base, isWholesale: true } }), prisma.user.count({ where: { ...base, isBlocked: true } })]),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER));
  const href = (f?: string) => `/admin/customers${f ? `?f=${f}` : ""}`;

  return (
    <div>
      <PageHeader title="Клиенты" subtitle={`Найдено: ${total}`} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Tabs items={[
          { href: href(), label: "Все", count: counts[0], active: !sp.f },
          { href: href("wholesale"), label: "Оптовики", count: counts[1], active: sp.f === "wholesale" },
          { href: href("blocked"), label: "Заблокированы", count: counts[2], active: sp.f === "blocked" },
        ]} />
        <form className="mb-4 flex gap-2" action="/admin/customers">
          {sp.f && <input type="hidden" name="f" value={sp.f} />}
          <input name="q" defaultValue={q} placeholder="Имя, телефон или email" className="field w-64 py-2" />
          <button className="btn-secondary px-4 py-2 text-sm">Найти</button>
        </form>
      </div>

      {users.length === 0 ? <Empty>Клиентов не найдено</Empty> : (
        <Table head={["Клиент", "Уровень", { label: "Баллы", className: "text-right" }, { label: "Заказов", className: "text-right" }, { label: "Сумма покупок", className: "text-right" }, "С нами с", ""]} minWidth={900}>
          {users.map((u) => (
            <tr key={u.id} className="hover:bg-pearl/60">
              <td className="px-4 py-3">
                <Link href={`/admin/customers/${u.id}`} className="font-semibold hover:text-clay">{u.name}</Link>
                <span className="block text-xs text-muted">{u.phone}{u.email ? ` · ${u.email}` : ""}</span>
              </td>
              <td className="px-4 py-3">
                {u.loyaltyLevel ? <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: u.loyaltyLevel.color ?? "#999" }} aria-hidden />{u.loyaltyLevel.name}</span> : "—"}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{num(u.loyaltyBalance)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{u._count.orders}</td>
              <td className="px-4 py-3 text-right tabular-nums">{money(u.lifetimeSpend)}</td>
              <td className="px-4 py-3 text-muted">{date(u.createdAt)}</td>
              <td className="px-4 py-3">
                {u.isWholesale && <Badge className="bg-olive-pale text-olive-dark">Опт</Badge>}{" "}
                {u.isBlocked && <Badge className="bg-clay-pale text-clay-dark">Заблокирован</Badge>}
              </td>
            </tr>
          ))}
        </Table>
      )}
      {pages > 1 && (
        <div className="mt-4 flex justify-center gap-1">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => {
            const p = new URLSearchParams(Object.entries({ f: sp.f, q: q || undefined, page: n > 1 ? String(n) : undefined }).filter(([, v]) => v) as [string, string][]);
            return <Link key={n} href={`/admin/customers${p.size ? `?${p}` : ""}`} className={`grid h-9 w-9 place-items-center rounded-full text-sm ${n === page ? "bg-ink text-white" : "hover:bg-paper"}`}>{n}</Link>;
          })}
        </div>
      )}
    </div>
  );
}

// Акции (автоматические скидки) и промокоды: список с состоянием и быстрым включением/выключением
import Link from "next/link";
import type { Discount } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { date, money, num } from "@/lib/admin/format";
import { toggleDiscountAction } from "@/lib/actions/admin/marketing";
import { AdminForm } from "@/components/admin/AdminForm";
import { Badge, Empty, PageHeader, Table, Tabs } from "@/components/admin/ui";

export const metadata = { title: "Акции и промокоды — админ-панель" };

const SCOPE = { PRODUCT: "Товар", CATEGORY: "Категория", BRAND: "Бренд", ORDER: "Весь заказ" } as const;

// Фактическое состояние скидки с учётом дат
function state(d: Discount, now: Date): [string, string] {
  if (!d.isActive) return ["Выключена", "bg-line text-muted"];
  if (d.startsAt > now) return ["Запланирована", "bg-gold/20 text-ink"];
  if (d.endsAt && d.endsAt <= now) return ["Завершилась", "bg-pearl text-muted"];
  if (d.usageLimit !== null && d.usageCount >= d.usageLimit) return ["Лимит исчерпан", "bg-pearl text-muted"];
  return ["Действует", "bg-olive-pale text-olive-dark"];
}

export default async function DiscountsPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  await requireStaff(["ADMIN"]);
  const { kind } = await searchParams;
  const now = new Date();
  const all = await prisma.discount.findMany({
    orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
    include: { product: { select: { name: true } }, category: { select: { name: true } }, brand: { select: { name: true } } },
  });
  const list = all.filter((d) => (kind === "promo" ? d.code : kind === "auto" ? !d.code : true));

  return (
    <div>
      <PageHeader title="Акции и промокоды" subtitle="Акции применяются автоматически, промокод клиент вводит в корзине" actions={<Link href="/admin/discounts/new" className="btn-primary">+ Создать</Link>} />
      <Tabs items={[
        { href: "/admin/discounts", label: "Все", count: all.length, active: !kind },
        { href: "/admin/discounts?kind=auto", label: "Акции", count: all.filter((d) => !d.code).length, active: kind === "auto" },
        { href: "/admin/discounts?kind=promo", label: "Промокоды", count: all.filter((d) => d.code).length, active: kind === "promo" },
      ]} />

      {list.length === 0 ? <Empty>Ничего нет</Empty> : (
        <Table head={["Название", "Применяется к", "Скидка", "Период", { label: "Использований", className: "text-right" }, "Состояние", ""]} minWidth={980}>
          {list.map((d) => {
            const [label, cls] = state(d, now);
            const target = d.product?.name ?? d.category?.name ?? d.brand?.name;
            return (
              <tr key={d.id} className="hover:bg-pearl/60">
                <td className="px-4 py-3">
                  <Link href={`/admin/discounts/${d.id}`} className="font-semibold hover:text-clay">{d.code ?? d.name}</Link>
                  {d.code && <span className="block text-xs text-muted">{d.name}</span>}
                </td>
                <td className="px-4 py-3">{SCOPE[d.scope]}{target && <span className="block text-xs text-muted">{target}</span>}</td>
                <td className="px-4 py-3 tabular-nums">
                  {d.type === "PERCENT" ? `−${d.value}%` : `−${money(d.value)}`}
                  {(d.minOrderAmount || d.firstOrderOnly || d.wholesaleOnly) && (
                    <span className="block text-xs text-muted">
                      {[d.minOrderAmount && `от ${num(d.minOrderAmount)}`, d.firstOrderOnly && "первый заказ", d.wholesaleOnly && "только опт"].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-muted">{date(d.startsAt)} — {d.endsAt ? date(d.endsAt) : "бессрочно"}</td>
                <td className="px-4 py-3 text-right tabular-nums">{d.code ? `${d.usageCount}${d.usageLimit !== null ? ` / ${d.usageLimit}` : ""}` : "—"}</td>
                <td className="px-4 py-3"><Badge className={cls}>{label}</Badge></td>
                <td className="px-4 py-3">
                  <AdminForm action={toggleDiscountAction} submit={d.isActive ? "Выключить" : "Включить"} buttonClassName="text-xs text-clay hover:underline" inline>
                    <input type="hidden" name="id" value={d.id} />
                  </AdminForm>
                </td>
              </tr>
            );
          })}
        </Table>
      )}
    </div>
  );
}

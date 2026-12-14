// Программа лояльности: уровни (порог и кешбэк), сводка по баллам
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { money, num, plural } from "@/lib/admin/format";
import { getSettings } from "@/lib/settings";
import { saveLevelAction } from "@/lib/actions/admin/marketing";
import { AdminForm } from "@/components/admin/AdminForm";
import { Card, Field, PageHeader, Stat } from "@/components/admin/ui";

export const metadata = { title: "Лояльность — админ-панель" };

export default async function LoyaltyAdminPage() {
  await requireStaff(["ADMIN"]);
  const since = new Date(Date.now() - 30 * 86_400_000);
  const [levels, balance, earned, spent, s] = await Promise.all([
    prisma.loyaltyLevel.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { users: true } } } }),
    prisma.user.aggregate({ where: { role: "CUSTOMER" }, _sum: { loyaltyBalance: true } }),
    prisma.loyaltyEntry.aggregate({ where: { createdAt: { gte: since }, amount: { gt: 0 } }, _sum: { amount: true } }),
    prisma.loyaltyEntry.aggregate({ where: { createdAt: { gte: since }, type: "SPENT" }, _sum: { amount: true } }),
    getSettings(),
  ]);

  return (
    <div>
      <PageHeader title="Программа лояльности" subtitle="1 балл = 1 сум. Кешбэк начисляется, когда заказ получает статус «Выполнен»." />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Stat label="Баллов на счетах клиентов" value={num(balance._sum.loyaltyBalance ?? 0)} hint="обязательства магазина" />
        <Stat label="Начислено за 30 дней" value={num(earned._sum.amount ?? 0)} />
        <Stat label="Списано за 30 дней" value={num(Math.abs(spent._sum.amount ?? 0))} />
      </div>

      <Card title="Уровни" actions={<Link href="/admin/settings" className="text-sm text-clay hover:underline">Правила баллов в настройках →</Link>}>
        <p className="mb-4 text-sm text-muted">
          Уровень зависит от суммы выполненных заказов. Сейчас: оплата баллами до {s["loyalty.maxSpendPercent"]}% заказа, баллы живут {s["loyalty.expireDays"]} дн., приветственный бонус {money(Number(s["loyalty.welcomeBonus"]))}. При смене порога уровни клиентов пересчитываются.
        </p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {levels.map((l, i) => (
            <div key={l.id} className="rounded-soft border border-line p-4">
              <div className="mb-3 flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ background: l.color ?? "#999" }} aria-hidden />
                <b>{l.name}</b>
                <span className="ml-auto text-xs text-muted">{l._count.users} {plural(l._count.users, "клиент", "клиента", "клиентов")}</span>
              </div>
              <AdminForm action={saveLevelAction} buttonClassName="btn-secondary px-4 py-2 text-sm">
                <input type="hidden" name="id" value={l.id} />
                <div className="space-y-3">
                  <Field label="Название"><input name="name" defaultValue={l.name} className="field py-2" /></Field>
                  <Field label="Порог, сум">{i === 0 ? <input name="minSpend" value={0} readOnly className="field bg-pearl py-2" /> : <input name="minSpend" type="number" min={1} defaultValue={l.minSpend} className="field py-2" />}</Field>
                  <Field label="Кешбэк, %"><input name="cashbackPercent" type="number" step="0.5" min={0} max={30} defaultValue={l.cashbackPercent} className="field py-2" /></Field>
                  <Field label="Цвет"><input name="color" type="color" defaultValue={l.color ?? "#999999"} className="h-10 w-full cursor-pointer rounded-soft border border-line" /></Field>
                </div>
              </AdminForm>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

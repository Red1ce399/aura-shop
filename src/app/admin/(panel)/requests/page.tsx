// Заявки на обратный звонок и консультацию: смена статуса
import type { RequestStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime } from "@/lib/admin/format";
import { requestStatusAction } from "@/lib/actions/admin/moderation";
import { AdminForm } from "@/components/admin/AdminForm";
import { Badge, Empty, PageHeader, Table, Tabs } from "@/components/admin/ui";

export const metadata = { title: "Заявки — админ-панель" };

const STATUS: Record<RequestStatus, [string, string]> = {
  NEW: ["Новая", "bg-clay-pale text-clay-dark"],
  IN_PROGRESS: ["В работе", "bg-gold/20 text-ink"],
  DONE: ["Обработана", "bg-olive-pale text-olive-dark"],
};

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireStaff();
  const sp = await searchParams;
  const status = sp.status && sp.status in STATUS ? (sp.status as RequestStatus) : undefined;
  const [list, counts] = await Promise.all([
    prisma.callbackRequest.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" }, take: 200 }),
    prisma.callbackRequest.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: RequestStatus) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <div>
      <PageHeader title="Заявки" subtitle="Обратный звонок и консультации с сайта" />
      <Tabs items={[
        { href: "/admin/requests", label: "Все", count: counts.reduce((s, c) => s + c._count, 0), active: !status },
        ...(Object.keys(STATUS) as RequestStatus[]).map((s) => ({ href: `/admin/requests?status=${s}`, label: STATUS[s][0], count: countOf(s), active: status === s })),
      ]} />
      {list.length === 0 ? <Empty>Заявок нет</Empty> : (
        <Table head={["Дата", "Имя", "Телефон", "Тема", "Статус", "Изменить"]} minWidth={860}>
          {list.map((r) => (
            <tr key={r.id} className="hover:bg-pearl/60">
              <td className="px-4 py-3 text-muted">{dateTime(r.createdAt)}</td>
              <td className="px-4 py-3 font-medium">{r.name}</td>
              <td className="px-4 py-3"><a href={`tel:${r.phone}`} className="hover:text-clay">{r.phone}</a></td>
              <td className="max-w-xs px-4 py-3 text-muted">{r.topic ?? "—"}</td>
              <td className="px-4 py-3"><Badge className={STATUS[r.status][1]}>{STATUS[r.status][0]}</Badge></td>
              <td className="px-4 py-3">
                <AdminForm action={requestStatusAction} submit="OK" buttonClassName="btn-secondary px-3 py-1.5 text-xs" inline className="flex items-center gap-2">
                  <input type="hidden" name="id" value={r.id} />
                  <select name="status" defaultValue={r.status} className="field w-36 py-1.5 text-sm" aria-label="Статус заявки">
                    {(Object.keys(STATUS) as RequestStatus[]).map((s) => <option key={s} value={s}>{STATUS[s][0]}</option>)}
                  </select>
                </AdminForm>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}

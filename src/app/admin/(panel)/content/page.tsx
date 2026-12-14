// Информационные и юридические страницы сайта
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime } from "@/lib/admin/format";
import { Badge, PageHeader, Table } from "@/components/admin/ui";

export const metadata = { title: "Страницы — админ-панель" };

export default async function ContentPage() {
  await requireStaff(["ADMIN"]);
  const pages = await prisma.page.findMany({ orderBy: [{ isLegal: "desc" }, { sortOrder: "asc" }] });
  return (
    <div>
      <PageHeader title="Страницы" subtitle="Тексты в формате Markdown. Юридические документы имеют версию — она сохраняется в согласии клиента." actions={<Link href="/admin/content/new" className="btn-primary">+ Новая страница</Link>} />
      <Table head={["Заголовок", "Адрес", "Тип", "Версия", "Изменена", "Статус"]} minWidth={820}>
        {pages.map((p) => (
          <tr key={p.id} className="hover:bg-pearl/60">
            <td className="px-4 py-3"><Link href={`/admin/content/${p.id}`} className="font-semibold hover:text-clay">{p.title}</Link></td>
            <td className="px-4 py-3 text-muted">/page/{p.slug}</td>
            <td className="px-4 py-3">{p.isLegal ? "Юридическая" : "Информационная"}</td>
            <td className="px-4 py-3 tabular-nums">{p.version ?? "—"}</td>
            <td className="px-4 py-3 text-muted">{dateTime(p.updatedAt)}</td>
            <td className="px-4 py-3">
              <Badge className={p.isPublished ? "bg-olive-pale text-olive-dark" : "bg-line text-muted"}>{p.isPublished ? "Опубликована" : "Скрыта"}</Badge>
              {p.showInFooter && p.isPublished && <span className="ml-2 text-xs text-muted">в подвале</span>}
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

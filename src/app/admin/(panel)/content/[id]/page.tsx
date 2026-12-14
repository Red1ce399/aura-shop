// Редактирование страницы (/admin/content/new — новая)
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { deletePageAction, savePageAction } from "@/lib/actions/admin/system";
import { AdminForm } from "@/components/admin/AdminForm";
import { Card, Field, PageHeader } from "@/components/admin/ui";

export default async function PageEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff(["ADMIN"]);
  const { id } = await params;
  const isNew = id === "new";
  const p = isNew ? null : await prisma.page.findUnique({ where: { id } });
  if (!isNew && !p) notFound();

  return (
    <div>
      <PageHeader
        title={p?.title ?? "Новая страница"}
        back={{ href: "/admin/content", label: "Все страницы" }}
        actions={p?.isPublished && <Link href={`/ru/page/${p.slug}`} target="_blank" className="text-sm text-clay hover:underline">На сайте ↗</Link>}
      />
      <Card>
        <AdminForm action={savePageAction} submit={isNew ? "Создать" : "Сохранить"}>
          <input type="hidden" name="id" value={p?.id ?? ""} />
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_120px_120px]">
            <Field label="Заголовок"><input name="title" defaultValue={p?.title} required className="field" /></Field>
            <Field label="Адрес (slug)" hint="Пусто — из заголовка"><input name="slug" defaultValue={p?.slug} className="field" /></Field>
            <Field label="Версия" hint="Для юр. документов"><input name="version" defaultValue={p?.version ?? ""} placeholder="1.1" className="field" /></Field>
            <Field label="Порядок"><input name="sortOrder" type="number" min={0} defaultValue={p?.sortOrder ?? 0} className="field" /></Field>
            <Field label="Текст (Markdown)" className="sm:col-span-4" hint="## Заголовок, **жирный**, - пункт списка. Переводы на другие языки при правке не меняются.">
              <textarea name="content" defaultValue={p?.content} rows={22} required className="field font-mono text-sm leading-relaxed" />
            </Field>
            <div className="flex flex-wrap gap-6 text-sm sm:col-span-4">
              <label className="flex items-center gap-2"><input type="checkbox" name="isPublished" defaultChecked={p ? p.isPublished : true} /> Опубликована</label>
              <label className="flex items-center gap-2"><input type="checkbox" name="showInFooter" defaultChecked={p ? p.showInFooter : true} /> Ссылка в подвале сайта</label>
              <label className="flex items-center gap-2"><input type="checkbox" name="isLegal" defaultChecked={p?.isLegal} /> Юридический документ</label>
            </div>
          </div>
        </AdminForm>
        {p && (
          <AdminForm action={deletePageAction} submit="Удалить страницу" confirm={`Удалить страницу «${p.title}»?`} buttonClassName="text-sm text-clay-dark hover:underline" className="mt-2 border-t border-line pt-2">
            <input type="hidden" name="id" value={p.id} />
          </AdminForm>
        )}
      </Card>
    </div>
  );
}

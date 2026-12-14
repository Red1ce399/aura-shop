// Категории деревом: редактирование в раскрывающейся строке, добавление, удаление пустых
import { requireStaff } from "@/lib/admin/auth";
import { categoryLabel, getCategoryTree, type CategoryNode } from "@/lib/admin/catalog";
import { deleteCategoryAction, saveCategoryAction } from "@/lib/actions/admin/catalog";
import { AdminForm } from "@/components/admin/AdminForm";
import { Card, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Категории — админ-панель" };

function Fields({ c, tree }: { c?: CategoryNode; tree: CategoryNode[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={c?.id ?? ""} />
      <label className="block text-sm"><span className="mb-1 block font-medium">Название</span><input name="name" defaultValue={c?.name} required className="field" /></label>
      <label className="block text-sm"><span className="mb-1 block font-medium">Адрес (slug)</span><input name="slug" defaultValue={c?.slug} placeholder="из названия" className="field" /></label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Родительская</span>
        <select name="parentId" defaultValue={c?.parentId ?? ""} className="field">
          <option value="">— корневая —</option>
          {tree.filter((t) => t.id !== c?.id && t.depth < 2).map((t) => <option key={t.id} value={t.id}>{categoryLabel(t)}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm"><span className="mb-1 block font-medium">Порядок</span><input name="sortOrder" type="number" min={0} defaultValue={c?.sortOrder ?? 0} className="field" /></label>
        <label className="block text-sm"><span className="mb-1 block font-medium">Иконка</span><input name="icon" defaultValue={c?.icon ?? ""} placeholder="paint-bucket" className="field" /></label>
      </div>
      <label className="block text-sm sm:col-span-2"><span className="mb-1 block font-medium">Описание</span><textarea name="description" defaultValue={c?.description ?? ""} rows={2} className="field" /></label>
      <label className="block text-sm sm:col-span-2"><span className="mb-1 block font-medium">SEO-текст под списком товаров</span><textarea name="seoText" defaultValue={c?.seoText ?? ""} rows={3} className="field" /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isVisible" defaultChecked={c ? c.isVisible : true} /> Показывать на сайте</label>
    </div>
  );
}

export default async function CategoriesPage() {
  await requireStaff(["ADMIN"]);
  const tree = await getCategoryTree();

  return (
    <div>
      <PageHeader title="Категории" subtitle={`Всего: ${tree.length}. Вложенность — до 3 уровней.`} />
      <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
        <Card>
          <ul className="divide-y divide-line">
            {tree.map((c) => (
              <li key={c.id}>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-3 py-2.5 hover:text-clay" style={{ paddingLeft: c.depth * 24 }}>
                    <span className="text-muted transition group-open:rotate-90" aria-hidden>›</span>
                    <span className={c.depth === 0 ? "font-semibold" : ""}>{c.name}</span>
                    {!c.isVisible && <span className="rounded bg-line px-1.5 text-[11px] text-muted">скрыта</span>}
                    <span className="ml-auto text-xs text-muted">{c.total} тов. · /{c.slug}</span>
                  </summary>
                  <div className="mb-4 rounded-soft bg-pearl p-4" style={{ marginLeft: c.depth * 24 }}>
                    <AdminForm action={saveCategoryAction}><Fields c={c} tree={tree} /></AdminForm>
                    <AdminForm action={deleteCategoryAction} submit="Удалить категорию" confirm={`Удалить категорию «${c.name}»?`} buttonClassName="text-xs text-clay-dark hover:underline" className="mt-1">
                      <input type="hidden" name="id" value={c.id} />
                    </AdminForm>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Новая категория">
          <AdminForm action={saveCategoryAction} submit="Добавить" resetOnSuccess><Fields tree={tree} /></AdminForm>
        </Card>
      </div>
    </div>
  );
}

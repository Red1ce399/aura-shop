// Бренды: список с количеством товаров, редактирование, добавление, удаление пустых
import type { Brand } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { deleteBrandAction, saveBrandAction } from "@/lib/actions/admin/catalog";
import { AdminForm } from "@/components/admin/AdminForm";
import { Card, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Бренды — админ-панель" };

function Fields({ b }: { b?: Brand }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={b?.id ?? ""} />
      <label className="block text-sm"><span className="mb-1 block font-medium">Название</span><input name="name" defaultValue={b?.name} required className="field" /></label>
      <label className="block text-sm"><span className="mb-1 block font-medium">Адрес (slug)</span><input name="slug" defaultValue={b?.slug} placeholder="из названия" className="field" /></label>
      <label className="block text-sm"><span className="mb-1 block font-medium">Страна</span><input name="country" defaultValue={b?.country ?? ""} className="field" /></label>
      <label className="block text-sm"><span className="mb-1 block font-medium">Логотип (ссылка)</span><input name="logoUrl" defaultValue={b?.logoUrl ?? ""} className="field" /></label>
      <label className="block text-sm sm:col-span-2"><span className="mb-1 block font-medium">Описание</span><textarea name="description" defaultValue={b?.description ?? ""} rows={2} className="field" /></label>
    </div>
  );
}

export default async function BrandsPage() {
  await requireStaff(["ADMIN"]);
  const brands = await prisma.brand.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });

  return (
    <div>
      <PageHeader title="Бренды" subtitle={`Всего: ${brands.length}`} />
      <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
        <Card>
          <ul className="divide-y divide-line">
            {brands.map((b) => (
              <li key={b.id}>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-3 py-2.5 hover:text-clay">
                    <span className="text-muted transition group-open:rotate-90" aria-hidden>›</span>
                    <span className="font-medium">{b.name}</span>
                    {b.country && <span className="text-sm text-muted">{b.country}</span>}
                    <span className="ml-auto text-xs text-muted">{b._count.products} тов.</span>
                  </summary>
                  <div className="mb-4 rounded-soft bg-pearl p-4">
                    <AdminForm action={saveBrandAction}><Fields b={b} /></AdminForm>
                    <AdminForm action={deleteBrandAction} submit="Удалить бренд" confirm={`Удалить бренд ${b.name}?`} buttonClassName="text-xs text-clay-dark hover:underline" className="mt-1">
                      <input type="hidden" name="id" value={b.id} />
                    </AdminForm>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Новый бренд">
          <AdminForm action={saveBrandAction} submit="Добавить" resetOnSuccess><Fields /></AdminForm>
        </Card>
      </div>
    </div>
  );
}

// Создание и редактирование акции или промокода (/admin/discounts/new — новая)
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime, money } from "@/lib/admin/format";
import { categoryLabel, getCategoryTree } from "@/lib/admin/catalog";
import { deleteDiscountAction, saveDiscountAction } from "@/lib/actions/admin/marketing";
import { AdminForm } from "@/components/admin/AdminForm";
import { ScopeSwitch } from "@/components/admin/ScopeSwitch";
import { Card, Field, PageHeader } from "@/components/admin/ui";

// Дата для поля datetime-local в местном времени
const toInput = (d: Date | null | undefined) => {
  if (!d) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export default async function DiscountEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff(["ADMIN"]);
  const { id } = await params;
  const isNew = id === "new";
  const [d, tree, brands] = await Promise.all([
    isNew ? null : prisma.discount.findUnique({
      where: { id },
      include: { product: { select: { sku: true, name: true } }, orderDiscounts: { take: 10, orderBy: { order: { createdAt: "desc" } }, include: { order: { select: { id: true, number: true, createdAt: true } } } }, _count: { select: { orderDiscounts: true } } },
    }),
    getCategoryTree(),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!isNew && !d) notFound();

  return (
    <div>
      <PageHeader title={d ? d.code ?? d.name : "Новая скидка"} subtitle={d ? (d.code ? "Промокод" : "Автоматическая акция") : "Без кода — автоматическая акция, с кодом — промокод"} back={{ href: "/admin/discounts", label: "Все скидки" }} />
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Card>
          <AdminForm action={saveDiscountAction} submit={isNew ? "Создать" : "Сохранить"}>
            <input type="hidden" name="id" value={d?.id ?? ""} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Название" hint="Видно клиенту в корзине и заказе"><input name="name" defaultValue={d?.name} required className="field" /></Field>
              <Field label="Промокод" hint="Пусто — акция применяется сама"><input name="code" defaultValue={d?.code ?? ""} className="field uppercase" placeholder="SPRING20" /></Field>
              <ScopeSwitch
                initial={d?.scope ?? "ORDER"}
                targets={{
                  PRODUCT: <Field label="Артикул товара"><input name="productSku" defaultValue={d?.product?.sku ?? ""} placeholder="AU-0001" className="field" /></Field>,
                  CATEGORY: (
                    <Field label="Категория">
                      <select name="categoryId" defaultValue={d?.categoryId ?? ""} className="field">
                        <option value="">Выберите…</option>
                        {tree.map((c) => <option key={c.id} value={c.id}>{categoryLabel(c)}</option>)}
                      </select>
                    </Field>
                  ),
                  BRAND: (
                    <Field label="Бренд">
                      <select name="brandId" defaultValue={d?.brandId ?? ""} className="field">
                        <option value="">Выберите…</option>
                        {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                      </select>
                    </Field>
                  ),
                }}
              />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Тип">
                  <select name="type" defaultValue={d?.type ?? "PERCENT"} className="field">
                    <option value="PERCENT">Процент</option>
                    <option value="FIXED">Сумма, сум</option>
                  </select>
                </Field>
                <Field label="Размер"><input name="value" type="number" min={1} defaultValue={d?.value} required className="field" /></Field>
              </div>
              <Field label="Потолок скидки, сум" hint="Для процентной скидки; пусто — без ограничения"><input name="maxDiscount" type="number" min={0} defaultValue={d?.maxDiscount ?? ""} className="field" /></Field>
              <Field label="Начало"><input name="startsAt" type="datetime-local" defaultValue={toInput(d?.startsAt ?? new Date())} required className="field" /></Field>
              <Field label="Окончание" hint="Пусто — бессрочно"><input name="endsAt" type="datetime-local" defaultValue={toInput(d?.endsAt)} className="field" /></Field>

              <fieldset className="grid gap-4 rounded-soft border border-line p-4 sm:col-span-2 sm:grid-cols-3">
                <legend className="px-1 text-sm font-medium">Условия промокода</legend>
                <Field label="Мин. сумма заказа"><input name="minOrderAmount" type="number" min={0} defaultValue={d?.minOrderAmount ?? ""} className="field" /></Field>
                <Field label="Всего использований"><input name="usageLimit" type="number" min={0} defaultValue={d?.usageLimit ?? ""} className="field" /></Field>
                <Field label="На одного клиента"><input name="perUserLimit" type="number" min={0} defaultValue={d?.perUserLimit ?? ""} className="field" /></Field>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="firstOrderOnly" defaultChecked={d?.firstOrderOnly} /> Только первый заказ</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="wholesaleOnly" defaultChecked={d?.wholesaleOnly} /> Только оптовикам</label>
              </fieldset>

              <Field label="Плашка на карточке" hint="Например «Акция ограничена!»"><input name="badge" defaultValue={d?.badge ?? ""} className="field" /></Field>
              <Field label="Описание"><input name="description" defaultValue={d?.description ?? ""} className="field" /></Field>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={d ? d.isActive : true} /> Включена</label>
            </div>
          </AdminForm>
        </Card>

        {d && (
          <div className="min-w-0 space-y-5">
            <Card title="Применения">
              <p className="text-sm">В заказах: <b>{d._count.orderDiscounts}</b>{d.code ? <> · счётчик промокода: <b>{d.usageCount}</b></> : null}</p>
              {d.orderDiscounts.length > 0 && (
                <ul className="mt-3 space-y-1.5 text-sm">
                  {d.orderDiscounts.map((od) => (
                    <li key={od.id} className="flex justify-between gap-2">
                      <a href={`/admin/orders/${od.order.id}`} className="hover:text-clay">{od.order.number}</a>
                      <span className="text-muted">−{money(od.amount)} · {dateTime(od.order.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card title="Удаление">
              <p className="text-sm text-muted">Использованную в заказах скидку удалить нельзя — только выключить.</p>
              <AdminForm action={deleteDiscountAction} submit="Удалить скидку" confirm="Удалить скидку безвозвратно?" buttonClassName="btn-secondary px-4 py-2 text-sm">
                <input type="hidden" name="id" value={d.id} />
              </AdminForm>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

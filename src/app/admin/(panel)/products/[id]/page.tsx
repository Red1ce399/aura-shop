// Редактирование товара: основные данные, характеристики, фото, фасовки с ценами и остатками, история цен.
// Адрес /admin/products/new — создание нового товара.
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ProductStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime, money, PRODUCT_STATUS } from "@/lib/admin/format";
import { categoryLabel, getCategoryTree, LOW_STOCK } from "@/lib/admin/catalog";
import { addVariantAction, deleteVariantAction, saveProductAction, saveVariantAction } from "@/lib/actions/admin/catalog";
import { AdminForm } from "@/components/admin/AdminForm";
import { Badge, Card, PageHeader } from "@/components/admin/ui";

function F({ label, children, hint, className = "" }: { label: string; children: React.ReactNode; hint?: string; className?: string }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

const small = "field px-3 py-2 text-sm";

export default async function ProductEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  await requireStaff(["ADMIN"]);
  const { id } = await params;
  const { created } = await searchParams;
  const isNew = id === "new";

  const [product, tree, brands] = await Promise.all([
    isNew ? null : prisma.product.findUnique({
      where: { id },
      include: {
        variants: { orderBy: { sortOrder: "asc" }, include: { priceLog: { orderBy: { createdAt: "desc" }, take: 5 } } },
        attributes: { orderBy: { sortOrder: "asc" } },
        images: { orderBy: { sortOrder: "asc" } },
      },
    }),
    getCategoryTree(),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!isNew && !product) notFound();
  const p = product;
  const attrText = p?.attributes.map((a) => [a.code, a.name, a.value, a.isFilterable ? "+" : ""].filter((x, i) => i < 3 || x).join(" | ")).join("\n") ?? "";
  const priceLog = p?.variants.flatMap((v) => v.priceLog.map((l) => ({ ...l, label: v.label }))).sort((a, b) => +b.createdAt - +a.createdAt).slice(0, 10) ?? [];

  return (
    <div>
      <PageHeader
        title={p ? p.name : "Новый товар"}
        subtitle={p ? `Артикул ${p.sku}` : "Заполните основные данные и первую фасовку — остальные фасовки добавите после сохранения"}
        back={{ href: "/admin/products", label: "Все товары" }}
        actions={p && (
          <div className="flex items-center gap-3">
            <Badge className={PRODUCT_STATUS[p.status][1]}>{PRODUCT_STATUS[p.status][0]}</Badge>
            {p.status === "ACTIVE" && <Link href={`/ru/product/${p.slug}`} target="_blank" className="text-sm text-clay hover:underline">На сайте ↗</Link>}
          </div>
        )}
      />
      {created && <p className="mb-4 rounded-soft bg-olive-pale px-4 py-3 text-sm text-olive-dark" role="status">Товар создан. Проверьте данные и опубликуйте его, когда будет готов.</p>}

      <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
        <Card title="Основные данные">
          <AdminForm action={saveProductAction} submit={isNew ? "Создать товар" : "Сохранить товар"}>
            <input type="hidden" name="id" value={p?.id ?? ""} />
            <div className="grid gap-4 sm:grid-cols-2">
              <F label="Название" className="sm:col-span-2"><input name="name" defaultValue={p?.name} required className="field" /></F>
              <F label="Адрес страницы (slug)" hint="Пусто — сформируется из названия"><input name="slug" defaultValue={p?.slug} className="field" /></F>
              <F label="Артикул"><input name="sku" defaultValue={p?.sku} required className="field" /></F>
              <F label="Категория">
                <select name="categoryId" defaultValue={p?.categoryId ?? ""} required className="field">
                  <option value="" disabled>Выберите…</option>
                  {tree.map((c) => <option key={c.id} value={c.id}>{categoryLabel(c)}</option>)}
                </select>
              </F>
              <F label="Бренд">
                <select name="brandId" defaultValue={p?.brandId ?? ""} required className="field">
                  <option value="" disabled>Выберите…</option>
                  {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </F>
              <F label="Статус">
                <select name="status" defaultValue={p?.status ?? "DRAFT"} className="field">
                  {(Object.keys(PRODUCT_STATUS) as ProductStatus[]).map((s) => <option key={s} value={s}>{PRODUCT_STATUS[s][0]}</option>)}
                </select>
              </F>
              <F label="Порядок сортировки" hint="Меньше — выше в каталоге"><input name="sortOrder" type="number" min={0} defaultValue={p?.sortOrder ?? 0} className="field" /></F>
              <F label="Страна производства"><input name="country" defaultValue={p?.country ?? ""} className="field" /></F>
              <F label="Краткое описание"><input name="shortDescription" defaultValue={p?.shortDescription ?? ""} className="field" /></F>
              <F label="Описание" className="sm:col-span-2"><textarea name="description" defaultValue={p?.description ?? ""} rows={5} className="field" /></F>
              <F label="Способ применения" className="sm:col-span-2"><textarea name="usage" defaultValue={p?.usage ?? ""} rows={3} className="field" /></F>

              <fieldset className="flex flex-wrap gap-x-6 gap-y-2 text-sm sm:col-span-2">
                <legend className="mb-2 font-medium">Отметки</legend>
                {([["isNew", "Новинка", p?.isNew], ["isFeatured", "Показывать на главной", p?.isFeatured], ["isTintable", "Доступна колеровка", p?.isTintable], ["isProductOfDay", "Товар дня", p?.isProductOfDay]] as const).map(([n, l, v]) => (
                  <label key={n} className="flex items-center gap-2"><input type="checkbox" name={n} defaultChecked={!!v} /> {l}</label>
                ))}
              </fieldset>

              <F label="Характеристики" className="sm:col-span-2" hint="Каждая строка: код | Название | Значение | + (плюс — использовать в фильтре). Коды фильтров: color, finish, country.">
                <textarea name="attributes" defaultValue={attrText} rows={6} className="field font-mono text-xs" placeholder={"color | Цвет | Белый | +\nfinish | Степень блеска | Матовая | +"} />
              </F>
              <F label="Фото" className="sm:col-span-2" hint="Ссылка на изображение на каждой строке; первое — главное">
                <textarea name="images" defaultValue={p?.images.map((i) => i.url).join("\n") ?? ""} rows={3} className="field font-mono text-xs" placeholder="https://… или /images/…" />
              </F>
              <F label="SEO-заголовок"><input name="seoTitle" defaultValue={p?.seoTitle ?? ""} className="field" /></F>
              <F label="SEO-описание"><input name="seoDescription" defaultValue={p?.seoDescription ?? ""} className="field" /></F>

              {isNew && (
                <fieldset className="grid gap-4 rounded-soft border border-line p-4 sm:col-span-2 sm:grid-cols-3">
                  <legend className="px-1 text-sm font-medium">Первая фасовка</legend>
                  <F label="Фасовка"><input name="variantLabel" placeholder="10 л" required className="field" /></F>
                  <F label="Цена, сум"><input name="variantPrice" type="number" min={0} required className="field" /></F>
                  <F label="Остаток, шт"><input name="variantStock" type="number" min={0} defaultValue={0} className="field" /></F>
                </fieldset>
              )}
            </div>
          </AdminForm>
        </Card>

        {p && (
          <div className="min-w-0 space-y-5">
            <Card title={`Фасовки (${p.variants.length})`}>
              <div className="space-y-4">
                {p.variants.map((v) => (
                  <div key={v.id} className={`rounded-soft border p-3 ${v.stock < LOW_STOCK ? "border-clay/50 bg-clay-pale/30" : "border-line"}`}>
                    <AdminForm action={saveVariantAction} submit="Сохранить" buttonClassName="btn-secondary px-4 py-2 text-sm">
                      <input type="hidden" name="id" value={v.id} />
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <F label="Фасовка"><input name="label" defaultValue={v.label} className={small} /></F>
                        <F label="Артикул" className="col-span-1 sm:col-span-3"><input name="sku" defaultValue={v.sku} className={small} /></F>
                        <F label="Цена"><input name="price" type="number" min={0} defaultValue={v.price} className={small} /></F>
                        <F label="Старая цена"><input name="oldPrice" type="number" min={0} defaultValue={v.oldPrice ?? ""} className={small} /></F>
                        <F label="Остаток"><input name="stock" type="number" min={0} defaultValue={v.stock} className={small} /></F>
                        <F label="Порядок"><input name="sortOrder" type="number" min={0} defaultValue={v.sortOrder} className={small} /></F>
                        <F label="Объём"><input name="amount" type="number" step="any" min={0} defaultValue={v.amount ?? ""} className={small} /></F>
                        <F label="Ед."><input name="unit" defaultValue={v.unit ?? ""} placeholder="л" className={small} /></F>
                        <label className="col-span-2 flex items-end gap-2 pb-2 text-sm"><input type="checkbox" name="isDefault" defaultChecked={v.isDefault} /> Основная фасовка</label>
                      </div>
                    </AdminForm>
                    {p.variants.length > 1 && (
                      <AdminForm action={deleteVariantAction} submit="Удалить фасовку" confirm={`Удалить фасовку ${v.label}?`} buttonClassName="text-xs text-clay-dark hover:underline" className="mt-2">
                        <input type="hidden" name="id" value={v.id} />
                      </AdminForm>
                    )}
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Добавить фасовку">
              <AdminForm action={addVariantAction} submit="Добавить" buttonClassName="btn-secondary px-4 py-2 text-sm" resetOnSuccess>
                <input type="hidden" name="productId" value={p.id} />
                <div className="grid grid-cols-2 gap-2">
                  <F label="Фасовка"><input name="label" placeholder="2,5 л" required className={small} /></F>
                  <F label="Артикул"><input name="sku" defaultValue={`${p.sku}-${p.variants.length + 1}`} required className={small} /></F>
                  <F label="Цена"><input name="price" type="number" min={0} required className={small} /></F>
                  <F label="Остаток"><input name="stock" type="number" min={0} defaultValue={0} className={small} /></F>
                  <F label="Объём"><input name="amount" type="number" step="any" min={0} className={small} /></F>
                  <F label="Ед."><input name="unit" placeholder="л" className={small} /></F>
                  <input type="hidden" name="sortOrder" value={p.variants.length} />
                </div>
              </AdminForm>
            </Card>

            <Card title="История цен">
              {priceLog.length === 0 ? <p className="text-sm text-muted">Цены не менялись.</p> : (
                <ul className="space-y-2 text-sm">
                  {priceLog.map((l) => (
                    <li key={l.id} className="flex flex-wrap justify-between gap-2">
                      <span>{l.label}: <span className="text-muted line-through">{money(l.oldPrice)}</span> → <b>{money(l.newPrice)}</b></span>
                      <span className="text-xs text-muted">{dateTime(l.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

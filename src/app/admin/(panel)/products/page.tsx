// Список товаров: поиск, фильтры по категории, бренду, статусу и малому остатку
import Link from "next/link";
import type { Prisma, ProductStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { money, num, PRODUCT_STATUS } from "@/lib/admin/format";
import { categoryLabel, getCategoryTree, LOW_STOCK } from "@/lib/admin/catalog";
import { getDescendantIds } from "@/lib/catalog";
import { Badge, Empty, PageHeader, Table } from "@/components/admin/ui";

export const metadata = { title: "Товары — админ-панель" };
const PER = 40;

type SP = { q?: string; category?: string; brand?: string; status?: string; stock?: string; page?: string };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireStaff(["ADMIN"]);
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const status = sp.status && sp.status in PRODUCT_STATUS ? (sp.status as ProductStatus) : undefined;
  const low = sp.stock === "low";
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.ProductWhereInput = {
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { sku: { contains: q.toUpperCase(), mode: "insensitive" } }, { variants: { some: { sku: { contains: q.toUpperCase(), mode: "insensitive" } } } }] } : {}),
    ...(sp.category ? { categoryId: { in: await getDescendantIds(sp.category) } } : {}),
    ...(sp.brand ? { brandId: sp.brand } : {}),
    ...(status ? { status } : {}),
    ...(low ? { variants: { some: { stock: { lt: LOW_STOCK } } } } : {}),
  };
  const [products, total, tree, brands] = await Promise.all([
    prisma.product.findMany({
      where, skip: (page - 1) * PER, take: PER, orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { brand: { select: { name: true } }, category: { select: { name: true } }, variants: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.product.count({ where }),
    getCategoryTree(),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER));
  const link = (patch: Partial<SP>) => {
    const p = new URLSearchParams(Object.entries({ ...sp, page: undefined, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/admin/products${p.size ? `?${p}` : ""}`;
  };

  return (
    <div>
      <PageHeader title="Товары" subtitle={`Найдено: ${total}`} actions={<Link href="/admin/products/new" className="btn-primary">+ Добавить товар</Link>} />

      <form className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_200px_160px_150px_auto_auto]" action="/admin/products">
        <input name="q" defaultValue={q} placeholder="Название или артикул" className="field py-2" />
        <select name="category" defaultValue={sp.category ?? ""} className="field py-2" aria-label="Категория">
          <option value="">Все категории</option>
          {tree.map((c) => <option key={c.id} value={c.id}>{categoryLabel(c)}</option>)}
        </select>
        <select name="brand" defaultValue={sp.brand ?? ""} className="field py-2" aria-label="Бренд">
          <option value="">Все бренды</option>
          {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select name="status" defaultValue={status ?? ""} className="field py-2" aria-label="Статус">
          <option value="">Любой статус</option>
          {(Object.keys(PRODUCT_STATUS) as ProductStatus[]).map((s) => <option key={s} value={s}>{PRODUCT_STATUS[s][0]}</option>)}
        </select>
        <label className="flex items-center gap-2 px-2 text-sm"><input type="checkbox" name="stock" value="low" defaultChecked={low} /> Остаток &lt; {LOW_STOCK}</label>
        <button className="btn-secondary px-4 py-2 text-sm">Показать</button>
      </form>

      {products.length === 0 ? <Empty>Товаров не найдено</Empty> : (
        <Table head={["Товар", "Категория / бренд", "Фасовки и цены", { label: "Остаток", className: "text-right" }, "Статус"]} minWidth={940}>
          {products.map((p) => {
            const stock = p.variants.reduce((s, v) => s + v.stock, 0);
            const lowVariants = p.variants.filter((v) => v.stock < LOW_STOCK);
            return (
              <tr key={p.id} className="align-top hover:bg-pearl/60">
                <td className="px-4 py-3">
                  <Link href={`/admin/products/${p.id}`} className="font-semibold hover:text-clay">{p.name}</Link>
                  <span className="block text-xs text-muted">{p.sku}{p.ratingCount ? ` · ★ ${p.ratingAvg.toFixed(1)} (${p.ratingCount})` : ""}</span>
                </td>
                <td className="px-4 py-3">{p.category.name}<span className="block text-xs text-muted">{p.brand.name}</span></td>
                <td className="px-4 py-3">
                  {p.variants.map((v) => (
                    <span key={v.id} className="block text-xs">
                      {v.label}: <b className="tabular-nums">{money(v.price)}</b>
                      {v.oldPrice ? <span className="ml-1 text-muted line-through">{num(v.oldPrice)}</span> : null}
                    </span>
                  ))}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  <span className={lowVariants.length ? "font-semibold text-clay-dark" : ""}>{num(stock)}</span>
                  {lowVariants.map((v) => <span key={v.id} className="block text-xs text-clay-dark">{v.label}: {v.stock}</span>)}
                </td>
                <td className="px-4 py-3"><Badge className={PRODUCT_STATUS[p.status][1]}>{PRODUCT_STATUS[p.status][0]}</Badge></td>
              </tr>
            );
          })}
        </Table>
      )}

      {pages > 1 && (
        <div className="mt-4 flex flex-wrap justify-center gap-1">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={link({ page: n > 1 ? String(n) : undefined })} className={`grid h-9 w-9 place-items-center rounded-full text-sm ${n === page ? "bg-ink text-white" : "hover:bg-paper"}`}>{n}</Link>
          ))}
        </div>
      )}
    </div>
  );
}

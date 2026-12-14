// Массовая смена цен на процент по категории, бренду или всему каталогу + последние изменения
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime } from "@/lib/admin/format";
import { categoryLabel, getCategoryTree } from "@/lib/admin/catalog";
import { BulkPriceForm } from "@/components/admin/BulkPriceForm";
import { Card, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Массовые цены — админ-панель" };

export default async function PricesPage() {
  await requireStaff(["ADMIN"]);
  const [tree, brands, recent] = await Promise.all([
    getCategoryTree(),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.adminLog.findMany({ where: { action: "PRICE_CHANGE" }, orderBy: { createdAt: "desc" }, take: 10, include: { user: { select: { name: true } } } }),
  ]);

  return (
    <div>
      <PageHeader title="Массовая смена цен" subtitle="Изменить цены сразу у группы товаров на заданный процент" />
      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <Card>
          <BulkPriceForm categories={tree.map((c) => ({ id: c.id, label: categoryLabel(c) }))} brands={brands.map((b) => ({ id: b.id, label: b.name }))} />
        </Card>
        <Card title="Последние изменения цен">
          {recent.length === 0 ? <p className="text-sm text-muted">Пока не было.</p> : (
            <ul className="space-y-3 text-sm">
              {recent.map((r) => (
                <li key={r.id}>
                  {r.summary}
                  <span className="block text-xs text-muted">{dateTime(r.createdAt)}{r.user ? ` · ${r.user.name}` : ""}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

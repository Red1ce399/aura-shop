// Данные каталога для админки
import { prisma } from "@/lib/db";

export type CategoryNode = { id: string; name: string; slug: string; parentId: string | null; depth: number; sortOrder: number; isVisible: boolean; icon: string | null; description: string | null; seoText: string | null; products: number; total: number };

// Категории деревом, в порядке обхода (родитель, затем его дети)
export async function getCategoryTree(): Promise<CategoryNode[]> {
  const all = await prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } });
  const out: CategoryNode[] = [];
  const walk = (parentId: string | null, depth: number) => {
    for (const c of all.filter((x) => x.parentId === parentId)) {
      out.push({ id: c.id, name: c.name, slug: c.slug, parentId: c.parentId, depth, sortOrder: c.sortOrder, isVisible: c.isVisible, icon: c.icon, description: c.description, seoText: c.seoText, products: c._count.products, total: c._count.products });
      walk(c.id, depth + 1);
    }
  };
  walk(null, 0);
  // Итог с подкатегориями: идём с конца, дети обходятся раньше родителей
  for (let i = out.length - 1; i >= 0; i--) {
    const parent = out.find((c) => c.id === out[i].parentId);
    if (parent) parent.total += out[i].total;
  }
  return out;
}

// Подпись для выпадающего списка с отступом по уровню
export const categoryLabel = (c: { name: string; depth: number }) => `${"   ".repeat(c.depth)}${c.depth ? "— " : ""}${c.name}`;

export const LOW_STOCK = 5;

// Дерево категорий: загружается одним запросом и собирается в памяти.
import { cache } from "react";
import { prisma } from "./db";
import { localized } from "@/i18n";
import type { Locale } from "@/i18n/config";

export type CategoryNode = {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  parentId: string | null;
  children: CategoryNode[];
};

const loadCategories = cache(() =>
  prisma.category.findMany({ where: { isVisible: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
);

/** Полное дерево с названиями на нужном языке */
export const getCategoryTree = cache(async (lang: Locale): Promise<CategoryNode[]> => {
  const rows = await loadCategories();
  const nodes = new Map<string, CategoryNode>(
    rows.map((c) => [c.id, { id: c.id, slug: c.slug, name: localized(c, "name", lang), icon: c.icon, parentId: c.parentId, children: [] }]),
  );
  const roots: CategoryNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
});

/** id категории и всех её потомков — для выборки товаров «включая подкатегории» */
export async function getDescendantIds(categoryId: string): Promise<string[]> {
  const rows = await loadCategories();
  const ids = [categoryId];
  for (let i = 0; i < ids.length; i++) {
    for (const c of rows) if (c.parentId === ids[i]) ids.push(c.id);
  }
  return ids;
}

/** id категории и всех её родителей (снизу вверх) — для акций на раздел */
export const getAncestorMap = cache(async (): Promise<Map<string, string[]>> => {
  const rows = await loadCategories();
  const byId = new Map(rows.map((c) => [c.id, c]));
  const map = new Map<string, string[]>();
  for (const c of rows) {
    const chain: string[] = [];
    let cur: (typeof rows)[number] | undefined = c;
    while (cur) { chain.push(cur.id); cur = cur.parentId ? byId.get(cur.parentId) : undefined; }
    map.set(c.id, chain);
  }
  return map;
});

/** Цепочка от корня до категории — для «хлебных крошек» */
export async function getCategoryPath(categoryId: string, lang: Locale): Promise<{ slug: string; name: string }[]> {
  const rows = await loadCategories();
  const byId = new Map(rows.map((c) => [c.id, c]));
  const path: { slug: string; name: string }[] = [];
  let current = byId.get(categoryId);
  while (current) {
    path.unshift({ slug: current.slug, name: localized(current, "name", lang) });
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return path;
}

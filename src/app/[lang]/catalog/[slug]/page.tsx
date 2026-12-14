// Страница категории: крошки, подкатегории, фильтры, товары (включая подкатегории), SEO-текст
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getDictionary, localized } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { getCategoryPath, getCategoryTree, getDescendantIds, type CategoryNode } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import { ProductListing } from "@/components/catalog/ProductListing";

const load = (slug: string) => prisma.category.findFirst({ where: { slug, isVisible: true } });

function findNode(nodes: CategoryNode[], id: string): CategoryNode | undefined {
  for (const n of nodes) { if (n.id === id) return n; const f = findNode(n.children, id); if (f) return f; }
}

export async function generateMetadata({ params }: PageProps<"/[lang]/catalog/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const cat = await load(slug);
  if (!cat || !isLocale(lang)) return {};
  const name = localized(cat, "name", lang);
  return { title: name, description: cat.description ?? undefined };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/[lang]/catalog/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const cat = await load(slug);
  if (!cat) notFound();

  const [dict, tree, path, ids, sp] = await Promise.all([getDictionary(lang), getCategoryTree(lang), getCategoryPath(cat.id, lang), getDescendantIds(cat.id), searchParams]);
  const node = findNode(tree, cat.id);
  // Подкатегории текущей категории, а для «листа» — соседние категории
  const parentNode = cat.parentId ? findNode(tree, cat.parentId) : undefined;
  const chips = node?.children.length ? node.children : parentNode?.children ?? [];

  return (
    <section className="container-page py-8">
      <Breadcrumbs items={[
        { href: `/${lang}`, label: dict.common.home },
        { href: `/${lang}/catalog`, label: dict.common.catalog },
        ...path.map((p, i) => (i === path.length - 1 ? { label: p.name } : { href: `/${lang}/catalog/${p.slug}`, label: p.name })),
      ]} />
      <h1 className="font-display text-4xl sm:text-5xl">{localized(cat, "name", lang)}</h1>
      {cat.description && lang === "ru" && <p className="mt-3 max-w-3xl text-muted">{cat.description}</p>}

      {chips.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {chips.map((c) => (
            <Link key={c.id} href={`/${lang}/catalog/${c.slug}`} className={`rounded-full border px-4 py-2 text-sm transition ${c.id === cat.id ? "border-ink bg-ink text-white" : "border-line bg-paper hover:border-ink"}`}>{c.name}</Link>
          ))}
        </div>
      )}

      <div className="mt-8">
        <ProductListing lang={lang} basePath={`/${lang}/catalog/${slug}`} searchParams={sp} query={{ categoryIds: ids }} />
      </div>

      {cat.seoText && lang === "ru" && <div className="prose-aura mt-16 max-w-4xl">{cat.seoText}</div>}
    </section>
  );
}

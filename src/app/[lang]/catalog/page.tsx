// Корень каталога: все разделы с подкатегориями
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { getCategoryTree } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import { CategoryIcon } from "@/components/layout/CategoryIcon";

export async function generateMetadata({ params }: PageProps<"/[lang]/catalog">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: (await getDictionary(lang)).catalog.title } : {};
}

export default async function CatalogRoot({ params }: PageProps<"/[lang]/catalog">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, tree] = await Promise.all([getDictionary(lang), getCategoryTree(lang)]);

  return (
    <section className="container-page py-8">
      <Breadcrumbs items={[{ href: `/${lang}`, label: dict.common.home }, { label: dict.common.catalog }]} />
      <h1 className="mb-10 font-display text-4xl sm:text-5xl">{dict.catalog.title}</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tree.map((c) => (
          <div key={c.id} className="rounded-studio border border-line bg-paper p-6 transition hover:shadow-card">
            <Link href={`/${lang}/catalog/${c.slug}`} className="flex items-center gap-3 hover:text-clay">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-clay-pale text-clay-dark"><CategoryIcon name={c.icon} size={20} /></span>
              <h2 className="font-display text-2xl leading-tight">{c.name}</h2>
            </Link>
            <ul className="mt-5 space-y-2">
              {c.children.map((s) => (
                <li key={s.id}><Link href={`/${lang}/catalog/${s.slug}`} className="text-sm text-muted transition hover:text-ink">{s.name}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

// Информационные и юридические страницы из БД (политика, оферта, доставка…)
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { markdownToHtml } from "@/lib/markdown";
import { formatDate, getDictionary, localized } from "@/i18n";
import { isLocale } from "@/i18n/config";

async function loadPage(slug: string) {
  return prisma.page.findFirst({ where: { slug, isPublished: true } });
}

export async function generateMetadata({ params }: PageProps<"/[lang]/page/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const page = await loadPage(slug);
  return page && isLocale(lang) ? { title: localized(page, "title", lang) } : {};
}

export default async function InfoPage({ params }: PageProps<"/[lang]/page/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const page = await loadPage(slug);
  if (!page) notFound();
  const dict = await getDictionary(lang);
  const html = markdownToHtml(localized(page, "content", lang), `/${lang}/page`);

  return (
    <article className="container-page max-w-4xl py-10">
      <nav className="mb-6 text-sm text-muted">
        <Link href={`/${lang}`} className="hover:text-ink">{dict.common.home}</Link> / <span>{localized(page, "title", lang)}</span>
      </nav>
      <h1 className="font-display text-4xl sm:text-5xl">{localized(page, "title", lang)}</h1>
      {page.isLegal && (
        <p className="mt-3 text-sm text-muted">
          {page.version && <>{dict.legal.version} {page.version} · </>}{dict.legal.updated}: {formatDate(page.updatedAt, lang)}
        </p>
      )}
      {lang !== "ru" && <p className="mt-6 rounded-xl bg-clay-pale px-4 py-3 text-sm text-clay-dark">{dict.legal.ruOnly}</p>}
      <div className="prose-aura mt-8" dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}

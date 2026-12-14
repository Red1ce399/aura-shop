// История баллов: начисления, списания, сгорания, корректировки
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { formatDate, formatNumber, getDictionary, t } from "@/i18n";
import { requireUser } from "@/lib/session";
import { getLoyaltySummary } from "@/lib/loyalty";
import { prisma } from "@/lib/db";

export async function generateMetadata({ params }: PageProps<"/[lang]/account/bonuses">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: (await getDictionary(lang)).account.bonuses, robots: { index: false } };
}

export default async function BonusesPage({ params }: PageProps<"/[lang]/account/bonuses">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const user = await requireUser(lang, `/${lang}/account/bonuses`);
  const summary = await getLoyaltySummary(user.id); // заодно сжигает просроченные баллы
  const [dict, entries] = await Promise.all([
    getDictionary(lang),
    prisma.loyaltyEntry.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 200 }),
  ]);
  const a = dict.account;
  const now = new Date();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl">{a.bonuses}</h1>
        <p className="text-lg">{a.balance}: <strong>{formatNumber(summary.balance, lang)}</strong></p>
      </div>
      {entries.length === 0 ? (
        <p className="rounded-studio border border-dashed border-line p-8 text-center text-muted">{a.noBonuses}</p>
      ) : (
        <ul className="divide-y divide-line rounded-studio border border-line bg-paper">
          {entries.map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="font-medium">{a.entryTypes[e.type]}</p>
                {/* Описание операции хранится на русском — показываем его только русской версии */}
                {lang === "ru" && <p className="text-sm text-muted">{e.description}</p>}
                <p className="text-xs text-muted">
                  {formatDate(e.createdAt, lang)}
                  {e.amount > 0 && e.expiresAt && e.expiresAt > now && ` · ${t(a.expires, { date: formatDate(e.expiresAt, lang) })}`}
                </p>
              </div>
              <span className={`shrink-0 text-lg font-semibold ${e.amount > 0 ? "text-olive-dark" : "text-clay-dark"}`}>{e.amount > 0 ? "+" : "−"}{formatNumber(Math.abs(e.amount), lang)}</span>
            </li>
          ))}
        </ul>
      )}
      <Link href={`/${lang}/loyalty`} className="mt-6 inline-block text-sm font-semibold hover:text-clay">{dict.loyalty.title} →</Link>
    </div>
  );
}

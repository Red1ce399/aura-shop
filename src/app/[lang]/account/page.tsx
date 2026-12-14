// Главная кабинета: уровень и баллы, прогресс до следующего уровня, последние заказы
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Hourglass } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { formatDate, formatNumber, formatPrice, getDictionary, localized, t } from "@/i18n";
import { requireUser } from "@/lib/session";
import { getLoyaltySummary } from "@/lib/loyalty";
import { prisma } from "@/lib/db";
import { OrdersTable } from "@/components/account/OrdersTable";

export async function generateMetadata({ params }: PageProps<"/[lang]/account">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: (await getDictionary(lang)).account.title, robots: { index: false } };
}

export default async function AccountPage({ params }: PageProps<"/[lang]/account">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const user = await requireUser(lang);
  const [dict, loyalty, orders] = await Promise.all([
    getDictionary(lang),
    getLoyaltySummary(user.id),
    prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 3 }),
  ]);
  const a = dict.account;
  const money = (n: number) => formatPrice(n, lang, dict.common.currency);
  const levelColor = loyalty.level?.color ?? "#9CA3AF";
  // Прогресс до следующего уровня: от порога текущего до порога следующего
  const from = loyalty.level?.minSpend ?? 0;
  const progress = loyalty.next ? Math.min(100, Math.round(((loyalty.lifetimeSpend - from) / (loyalty.next.minSpend - from)) * 100)) : 100;

  return (
    <div className="space-y-8">
      <h1 className="font-display text-4xl sm:text-5xl">{t(a.hello, { name: user.name.split(" ")[0] })}</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-studio bg-ink p-6 text-white">
          <p className="text-xs uppercase tracking-[.2em] text-white/60">{a.balance}</p>
          <p className="mt-2 text-5xl font-semibold">{formatNumber(loyalty.balance, lang)}</p>
          {loyalty.nearestExpiry && <p className="mt-3 flex items-center gap-2 text-sm text-white/70"><Hourglass size={14} /> {t(a.expires, { date: formatDate(loyalty.nearestExpiry, lang) })}</p>}
          <Link href={`/${lang}/account/bonuses`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold hover:gap-3">{a.history} <ArrowUpRight size={15} /></Link>
        </div>

        <div className="rounded-studio border border-line bg-paper p-6">
          <p className="text-xs uppercase tracking-[.2em] text-muted">{a.level}</p>
          <p className="mt-2 flex items-center gap-3 font-display text-4xl">
            <span className="h-4 w-4 rounded-full" style={{ background: levelColor }} />
            {loyalty.level ? localized(loyalty.level, "name", lang) : "—"}
            <span className="text-lg text-muted">{t(dict.loyalty.cashback, { n: loyalty.level?.cashbackPercent ?? 0 })}</span>
          </p>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full" style={{ width: `${progress}%`, background: levelColor }} /></div>
          <p className="mt-2 text-sm text-muted">
            {loyalty.next ? t(a.nextLevel, { level: localized(loyalty.next, "name", lang), sum: money(loyalty.leftToNext) }) : a.maxLevel}
          </p>
          <p className="mt-1 text-xs text-muted">{a.lifetime}: {money(loyalty.lifetimeSpend)}</p>
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-3xl">{a.recentOrders}</h2>
          {orders.length > 0 && <Link href={`/${lang}/account/orders`} className="text-sm font-semibold hover:text-clay">{a.allOrders}</Link>}
        </div>
        <OrdersTable orders={orders} lang={lang} dict={dict} />
      </div>
    </div>
  );
}

// Страница программы лояльности: как копить и тратить, уровни из БД, оптовые условия.
// Числа (лимит списания, срок жизни баллов, оптовая скидка) берутся из настроек магазина.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Coins, HardHat, Hourglass, ShoppingBag } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { formatPrice, getDictionary, localized, t } from "@/i18n";
import { getLevels } from "@/lib/loyalty";
import { getNumberSetting } from "@/lib/settings";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";

export async function generateMetadata({ params }: PageProps<"/[lang]/loyalty">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return { title: dict.loyalty.title, description: dict.loyalty.intro };
}

export default async function LoyaltyPage({ params }: PageProps<"/[lang]/loyalty">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, levels, maxPercent, days, wholesale] = await Promise.all([
    getDictionary(lang), getLevels(), getNumberSetting("loyalty.maxSpendPercent"), getNumberSetting("loyalty.expireDays"), getNumberSetting("wholesale.discountPercent"),
  ]);
  const l = dict.loyalty;

  const steps = [
    { icon: ShoppingBag, title: l.earnTitle, text: l.earnText },
    { icon: Coins, title: l.spendTitle, text: t(l.spendText, { percent: maxPercent }) },
    { icon: Hourglass, title: l.expireTitle, text: t(l.expireText, { days }) },
  ];

  return (
    <section className="container-page py-8">
      <Breadcrumbs items={[{ href: `/${lang}`, label: dict.common.home }, { label: l.title }]} />

      <div className="mt-6 overflow-hidden rounded-studio bg-ink p-8 text-white sm:p-12">
        <p className="text-xs uppercase tracking-[.2em] text-white/60">{dict.home.loyaltyKicker}</p>
        <h1 className="mt-3 font-display text-5xl sm:text-6xl">{dict.home.loyaltyTitle}</h1>
        <p className="mt-4 max-w-2xl text-white/80">{l.intro}</p>
        <Link href={`/${lang}/login`} className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-pearl">{l.joinCta} <ArrowUpRight size={16} /></Link>
      </div>

      <h2 className="mt-14 font-display text-4xl">{l.howTitle}</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {steps.map((s) => (
          <div key={s.title} className="rounded-studio border border-line bg-paper p-6">
            <s.icon size={28} strokeWidth={1.4} className="text-clay" />
            <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{s.text}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-14 font-display text-4xl">{l.levels}</h2>
      <p className="mt-2 text-muted">{l.levelsText}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {levels.map((lv) => (
          <div key={lv.id} className="relative overflow-hidden rounded-studio border border-line bg-paper p-6">
            <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: lv.color ?? "#ccc" }} />
            <p className="font-display text-3xl">{localized(lv, "name", lang)}</p>
            <p className="mt-1 text-sm text-muted">{lv.minSpend > 0 ? t(l.from, { sum: formatPrice(lv.minSpend, lang, dict.common.currency) }) : "—"}</p>
            <p className="mt-6 text-4xl font-semibold" style={{ color: lv.color ?? undefined }}>{lv.cashbackPercent}%</p>
            <p className="text-sm text-muted">{t(l.cashback, { n: lv.cashbackPercent })}</p>
          </div>
        ))}
      </div>

      {wholesale > 0 && (
        <div className="mt-14 flex flex-col gap-4 rounded-studio bg-olive-pale p-8 sm:flex-row sm:items-center">
          <HardHat size={40} strokeWidth={1.3} className="shrink-0 text-olive-dark" />
          <div>
            <h2 className="font-display text-3xl">{l.wholesaleTitle}</h2>
            <p className="mt-2 text-sm leading-6">{t(l.wholesaleText, { n: wholesale })}</p>
          </div>
        </div>
      )}

      <Link href={`/${lang}/page/loyalty-rules`} className="mt-10 inline-flex items-center gap-2 text-sm font-semibold hover:text-clay">{l.rules} <ArrowUpRight size={16} /></Link>
    </section>
  );
}

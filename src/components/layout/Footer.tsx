// Подвал сайта: разделы каталога, страницы для покупателей, документы, контакты, подписка.
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getDictionary, localized } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { getCategoryTree } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { prisma } from "@/lib/db";
import { SubscribeForm } from "../forms/SubscribeForm";

export async function Footer({ lang }: { lang: Locale }) {
  const [dict, tree, settings, pages] = await Promise.all([
    getDictionary(lang),
    getCategoryTree(lang),
    getSettings(),
    prisma.page.findMany({ where: { isPublished: true, showInFooter: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  const f = dict.footer;
  const info = pages.filter((p) => !p.isLegal);
  const legal = pages.filter((p) => p.isLegal);
  const heading = "mb-4 text-xs font-semibold uppercase tracking-[.18em] text-white/45";
  const link = "text-sm text-white/75 transition hover:text-white";

  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.4fr] lg:px-8">
        <div>
          <Link href={`/${lang}`} className="font-display text-4xl">AURA<span className="text-clay">.</span></Link>
          <ul className="mt-6 space-y-3 text-sm text-white/70">
            <li className="flex gap-3"><Phone size={16} className="mt-0.5 shrink-0 text-clay" /><a href={`tel:${settings["store.phone"].replace(/[^\d+]/g, "")}`} className="hover:text-white">{settings["store.phone"]}</a></li>
            <li className="flex gap-3"><Mail size={16} className="mt-0.5 shrink-0 text-clay" /><a href={`mailto:${settings["store.email"]}`} className="hover:text-white">{settings["store.email"]}</a></li>
            <li className="flex gap-3"><MapPin size={16} className="mt-0.5 shrink-0 text-clay" />{settings["store.address"]}</li>
            <li className="flex gap-3"><Clock size={16} className="mt-0.5 shrink-0 text-clay" />{settings["store.hours"]}</li>
          </ul>
        </div>

        <div>
          <p className={heading}>{dict.common.catalog}</p>
          <ul className="space-y-2.5">
            {tree.slice(0, 7).map((c) => <li key={c.id}><Link href={`/${lang}/catalog/${c.slug}`} className={link}>{c.name}</Link></li>)}
          </ul>
        </div>

        <div>
          <p className={heading}>{f.customers}</p>
          <ul className="space-y-2.5">
            {info.map((p) => <li key={p.id}><Link href={`/${lang}/page/${p.slug}`} className={link}>{localized(p, "title", lang)}</Link></li>)}
            <li><Link href={`/${lang}/sale`} className={link}>{dict.header.sale}</Link></li>
            <li><Link href={`/${lang}/brands`} className={link}>{dict.header.brands}</Link></li>
            <li><Link href={`/${lang}/loyalty`} className={link}>{dict.loyalty.title}</Link></li>
            <li><Link href={`/${lang}/news`} className={link}>{f.news}</Link></li>
          </ul>
        </div>

        <div>
          <p className={heading}>{f.documents}</p>
          <ul className="space-y-2.5">
            {legal.map((p) => <li key={p.id}><Link href={`/${lang}/page/${p.slug}`} className={link}>{localized(p, "title", lang)}</Link></li>)}
          </ul>
        </div>

        <div>
          <p className={heading}>{f.subscribeTitle}</p>
          <SubscribeForm lang={lang} labels={{ placeholder: f.subscribePlaceholder, button: f.subscribeButton, done: f.subscribeDone, consent: f.subscribeConsent }} />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-3 px-5 py-5 text-xs text-white/40 lg:px-8">
          <span>© {new Date().getFullYear()} AURA. {f.rights}.</span>
          <span>{dict.common.demo}</span>
        </div>
      </div>
    </footer>
  );
}

// Шапка сайта (серверный компонент): верхняя полоса с контактами + липкая основная строка.
import Link from "next/link";
import { Suspense } from "react";
import { GitCompareArrows, Heart, Search, ShoppingBag, User } from "lucide-react";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { getCategoryTree } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { CatalogMenu } from "./CatalogMenu";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { CallbackDialog } from "../forms/CallbackDialog";

export type HeaderCounters = { cart: number; favorites: number; compare: number; userName?: string | null };

export async function Header({ lang, counters }: { lang: Locale; counters: HeaderCounters }) {
  const [dict, tree, settings] = await Promise.all([getDictionary(lang), getCategoryTree(lang), getSettings()]);
  const h = dict.header;
  const callbackLabels = { ...dict.callback, close: dict.common.close, errPhone: dict.auth.errPhone, consent: dict.auth.consent };

  const icon = (href: string, label: string, Icon: typeof Heart, count?: number) => (
    <Link href={href} aria-label={label} className="relative flex flex-col items-center gap-0.5 text-[11px] text-muted transition hover:text-ink">
      <Icon size={21} strokeWidth={1.5} className="text-ink" />
      <span className="hidden xl:block">{label}</span>
      {!!count && <span className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-clay px-1 text-[10px] font-semibold text-white">{count}</span>}
    </Link>
  );

  return (
    <>
      {/* Верхняя полоса */}
      <div className="bg-ink text-[11px] tracking-wide text-white/65">
        <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between gap-4 px-5 lg:px-8">
          <span className="hidden truncate md:block">{h.city} · {settings["store.hours"]}</span>
          <span className="truncate text-clay-pale">{h.promo}</span>
          <div className="flex shrink-0 items-center gap-5">
            <a href={`tel:${settings["store.phone"].replace(/[^\d+]/g, "")}`} className="hidden font-medium text-white sm:block">{settings["store.phone"]}</a>
            <span className="hidden lg:block"><CallbackDialog labels={callbackLabels} lang={lang} trigger={h.callback} /></span>
            <Suspense><LanguageSwitcher lang={lang} label={h.language} dark /></Suspense>
          </div>
        </div>
      </div>

      {/* Основная строка */}
      {/* Без backdrop-filter: он сделал бы шапку контейнером для fixed-элементов меню */}
      {/* Фон — на внутреннем relative-блоке, чтобы он рисовался поверх затемнения меню (-z-10) */}
      <header className="sticky top-0 z-30 border-b border-line/80">
        <div className="relative bg-pearl">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center gap-4 px-5 lg:gap-6 lg:px-8">
          <Link href={`/${lang}`} className="font-display text-[28px] leading-none tracking-tight">AURA<span className="text-clay">.</span></Link>
          <CatalogMenu tree={tree} lang={lang} labels={{ catalog: dict.common.catalog, allCategories: h.allCategories, close: dict.common.close, sale: h.sale, novelties: h.novelties, brands: h.brands }} />

          <form action={`/${lang}/search`} className="hidden flex-1 md:block">
            <label className="flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 transition focus-within:border-ink">
              <Search size={17} className="text-muted" />
              <input name="q" type="search" placeholder={dict.common.searchPlaceholder} className="w-full bg-transparent text-sm outline-none placeholder:text-muted" />
            </label>
          </form>

          <nav className="ml-auto flex items-center gap-5 md:ml-0">
            <Link href={`/${lang}/search`} aria-label={dict.common.search} className="md:hidden"><Search size={21} strokeWidth={1.5} /></Link>
            <span className="hidden sm:block">{icon(`/${lang}/compare`, h.compare, GitCompareArrows, counters.compare)}</span>
            {icon(`/${lang}/account/favorites`, h.favorites, Heart, counters.favorites)}
            {icon(counters.userName ? `/${lang}/account` : `/${lang}/login`, counters.userName ? counters.userName.split(" ")[0] : h.login, User)}
            {icon(`/${lang}/cart`, h.cart, ShoppingBag, counters.cart)}
          </nav>
        </div>
        </div>
      </header>
    </>
  );
}

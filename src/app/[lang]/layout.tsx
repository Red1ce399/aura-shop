// Корневой layout витрины. Язык — первый сегмент адреса: /ru, /zh, /es…
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { COOKIE_NOTICE } from "@/lib/cookieNotice";
import "../globals.css";
import { inter, display } from "../fonts";
import { LOCALES, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getCartCount } from "@/lib/cart";
import { getCurrentUser } from "@/lib/session";
import { getCompareIds } from "@/lib/compare";
import { prisma } from "@/lib/db";
import { UserStateProvider } from "@/components/user/UserState";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: { default: dict.meta.title, template: "%s | AURA" },
    description: dict.meta.description,
    // Альтернативные языковые версии для поисковиков
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])) },
  };
}

export default async function StoreLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const [dict, user, cart, compare, jar] = await Promise.all([getDictionary(lang), getCurrentUser(), getCartCount(), getCompareIds(), cookies()]);
  const showCookieNotice = !jar.has(COOKIE_NOTICE);
  const favorites = user ? (await prisma.favorite.findMany({ where: { userId: user.id }, select: { productId: true } })).map((f) => f.productId) : [];
  const counters = { cart, favorites: favorites.length, compare: compare.length, userName: user?.name ?? null };
  const p = dict.product;

  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <body className={`${inter.variable} ${display.variable} flex min-h-screen flex-col bg-pearl`}>
        <UserStateProvider value={{ lang, favorites, compare, labels: { toFavorites: p.toFavorites, inFavorites: p.inFavorites, toCompare: p.toCompare, inCompare: p.inCompare } }}>
          <Header lang={lang} counters={counters} />
          <main className="flex-1">{children}</main>
          <Footer lang={lang} />
          {showCookieNotice && <CookieBanner lang={lang} text={dict.cookie.text} accept={dict.cookie.accept} policy={dict.cookie.policy} />}
        </UserStateProvider>
      </body>
    </html>
  );
}

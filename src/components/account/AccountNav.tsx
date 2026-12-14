"use client";
// Меню личного кабинета с подсветкой текущего раздела и кнопкой выхода
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { Coins, Heart, LayoutDashboard, LogOut, MapPin, Package, UserRound } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";

const ICONS = { "": LayoutDashboard, orders: Package, bonuses: Coins, favorites: Heart, addresses: MapPin, profile: UserRound } as const;

export function AccountNav({ lang, items, logout }: { lang: string; items: { slug: keyof typeof ICONS; label: string }[]; logout: string }) {
  const path = usePathname();
  const [pending, start] = useTransition();
  const base = `/${lang}/account`;

  return (
    <nav className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-col">
      {items.map(({ slug, label }) => {
        const href = slug ? `${base}/${slug}` : base;
        const active = slug ? path.startsWith(href) : path === base;
        const Icon = ICONS[slug];
        return (
          <Link key={slug} href={href} className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition ${active ? "bg-ink text-white" : "hover:bg-paper"}`}>
            <Icon size={16} /> {label}
          </Link>
        );
      })}
      <button type="button" disabled={pending} onClick={() => start(() => logoutAction(lang))} className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm text-muted transition hover:bg-paper hover:text-clay-dark lg:mt-4">
        <LogOut size={16} /> {logout}
      </button>
    </nav>
  );
}

"use client";
// Боковое меню админки: подсветка раздела, счётчики новых заказов/отзывов/заявок, выход
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import {
  BadgePercent, Boxes, ClipboardList, Crown, FileText, FolderTree, LayoutDashboard, LogOut, MessageSquare,
  PhoneCall, ScrollText, Settings, ShoppingCart, Tags, TrendingUp, Users,
} from "lucide-react";
import { adminLogoutAction } from "@/lib/actions/admin/auth";

const ICONS = {
  dashboard: LayoutDashboard, orders: ShoppingCart, products: Boxes, prices: TrendingUp, categories: FolderTree, brands: Tags,
  discounts: BadgePercent, loyalty: Crown, customers: Users, reviews: MessageSquare, requests: PhoneCall, content: FileText,
  settings: Settings, log: ScrollText, other: ClipboardList,
} as const;

export type NavItem = { href: string; label: string; icon: keyof typeof ICONS; badge?: number };

export function AdminNav({ groups, user }: { groups: { title: string; items: NavItem[] }[]; user: { name: string; role: string } }) {
  const path = usePathname();
  const [pending, start] = useTransition();
  return (
    <div className="flex h-full flex-col">
      <Link href="/admin" className="mb-8 block font-display text-3xl">AURA<span className="text-clay">.</span>
        <span className="mt-1 block font-sans text-[10px] uppercase tracking-[.2em] text-muted">Админ-панель</span>
      </Link>
      <nav className="flex-1 space-y-6 overflow-y-auto">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="mb-2 px-3 text-[10px] uppercase tracking-[.2em] text-muted">{g.title}</p>
            <div className="space-y-0.5">
              {g.items.map((it) => {
                const active = it.href === "/admin" ? path === "/admin" : path.startsWith(it.href);
                const Icon = ICONS[it.icon];
                return (
                  <Link key={it.href} href={it.href} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${active ? "bg-ink text-white" : "text-ink/80 hover:bg-pearl"}`}>
                    <Icon size={16} /> <span className="flex-1">{it.label}</span>
                    {!!it.badge && <span className={`rounded-full px-1.5 text-[11px] font-semibold ${active ? "bg-white text-ink" : "bg-clay text-white"}`}>{it.badge}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="mt-6 border-t border-line pt-4 text-sm">
        <p className="font-medium">{user.name}</p>
        <p className="text-xs text-muted">{user.role === "ADMIN" ? "Администратор" : "Менеджер"}</p>
        <div className="mt-3 flex gap-4 text-xs">
          <Link href="/ru" target="_blank" className="text-muted hover:text-ink">Открыть сайт ↗</Link>
          <button type="button" disabled={pending} onClick={() => start(() => adminLogoutAction())} className="flex items-center gap-1 text-muted hover:text-clay-dark"><LogOut size={12} /> Выйти</button>
        </div>
      </div>
    </div>
  );
}

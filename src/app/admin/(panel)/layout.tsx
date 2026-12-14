// Каркас админки: проверка доступа, меню по ролям, счётчики «требует внимания»
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { AdminNav, type NavItem } from "@/components/admin/AdminNav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  const isAdmin = user.role === "ADMIN";
  const [newOrders, pendingReviews, newRequests] = await Promise.all([
    prisma.order.count({ where: { status: "NEW" } }),
    prisma.review.count({ where: { isApproved: false } }),
    prisma.callbackRequest.count({ where: { status: "NEW" } }),
  ]);

  const groups: { title: string; items: NavItem[] }[] = [
    {
      title: "Продажи",
      items: [
        { href: "/admin", label: "Обзор", icon: "dashboard" },
        { href: "/admin/orders", label: "Заказы", icon: "orders", badge: newOrders },
        { href: "/admin/customers", label: "Клиенты", icon: "customers" },
        { href: "/admin/reviews", label: "Отзывы", icon: "reviews", badge: pendingReviews },
        { href: "/admin/requests", label: "Заявки", icon: "requests", badge: newRequests },
      ],
    },
    ...(isAdmin
      ? [
          {
            title: "Каталог",
            items: [
              { href: "/admin/products", label: "Товары", icon: "products" as const },
              { href: "/admin/prices", label: "Массовые цены", icon: "prices" as const },
              { href: "/admin/categories", label: "Категории", icon: "categories" as const },
              { href: "/admin/brands", label: "Бренды", icon: "brands" as const },
            ],
          },
          {
            title: "Маркетинг",
            items: [
              { href: "/admin/discounts", label: "Акции и промокоды", icon: "discounts" as const },
              { href: "/admin/loyalty", label: "Лояльность", icon: "loyalty" as const },
            ],
          },
          {
            title: "Система",
            items: [
              { href: "/admin/content", label: "Страницы", icon: "content" as const },
              { href: "/admin/settings", label: "Настройки", icon: "settings" as const },
              { href: "/admin/log", label: "Журнал действий", icon: "log" as const },
            ],
          },
        ]
      : []),
  ];

  return (
    <div className="flex min-h-screen text-ink">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-line bg-paper p-5 lg:block">
        <AdminNav groups={groups} user={{ name: user.name, role: user.role }} />
      </aside>
      {/* На узких экранах — меню сверху, свёрнутое в details */}
      <div className="min-w-0 flex-1">
        <details className="border-b border-line bg-paper p-4 lg:hidden">
          <summary className="cursor-pointer font-display text-2xl">AURA<span className="text-clay">.</span> <span className="font-sans text-sm text-muted">меню</span></summary>
          <div className="mt-4"><AdminNav groups={groups} user={{ name: user.name, role: user.role }} /></div>
        </details>
        <main className="p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

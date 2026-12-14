// Общий каркас личного кабинета. Без входа — на страницу входа с возвратом в кабинет.
import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getCurrentUser } from "@/lib/session";
import { formatPhone } from "@/lib/validation";
import { AccountNav } from "@/components/account/AccountNav";

export default async function AccountLayout({ children, params }: LayoutProps<"/[lang]/account">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect(`/${lang}/login?next=${encodeURIComponent(`/${lang}/account`)}`);
  const dict = await getDictionary(lang);
  const a = dict.account;

  return (
    <section className="container-page py-8">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        {/* min-w-0: иначе прокручиваемое меню растягивает ячейку сетки на мобильном */}
        <aside className="min-w-0">
          <div className="mb-4 hidden px-4 lg:block">
            <p className="font-display text-2xl leading-tight">{user.name}</p>
            <p className="text-sm text-muted">{formatPhone(user.phone)}</p>
            {user.isWholesale && <span className="mt-2 inline-block rounded-full bg-olive-pale px-2.5 py-0.5 text-xs text-olive-dark">{a.wholesale}</span>}
          </div>
          <AccountNav
            lang={lang}
            logout={a.logout}
            items={[
              { slug: "", label: a.title },
              { slug: "orders", label: a.orders },
              { slug: "bonuses", label: a.bonuses },
              { slug: "favorites", label: a.favorites },
              { slug: "addresses", label: a.addresses },
              { slug: "profile", label: a.profile },
            ]}
          />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

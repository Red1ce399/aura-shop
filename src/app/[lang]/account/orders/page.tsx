// Все заказы пользователя
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { OrdersTable } from "@/components/account/OrdersTable";

export async function generateMetadata({ params }: PageProps<"/[lang]/account/orders">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: (await getDictionary(lang)).account.orders, robots: { index: false } };
}

export default async function OrdersPage({ params }: PageProps<"/[lang]/account/orders">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const user = await requireUser(lang, `/${lang}/account/orders`);
  const [dict, orders] = await Promise.all([getDictionary(lang), prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } })]);
  return (
    <div>
      <h1 className="mb-6 font-display text-4xl">{dict.account.orders}</h1>
      <OrdersTable orders={orders} lang={lang} dict={dict} />
    </div>
  );
}

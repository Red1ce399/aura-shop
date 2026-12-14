// Модерация отзывов: публикация, скрытие, удаление. Рейтинг товара пересчитывается автоматически.
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime } from "@/lib/admin/format";
import { reviewAction } from "@/lib/actions/admin/moderation";
import { AdminForm } from "@/components/admin/AdminForm";
import { Badge, Empty, PageHeader, Tabs } from "@/components/admin/ui";

export const metadata = { title: "Отзывы — админ-панель" };

function Op({ id, op, label, cls, confirm }: { id: string; op: string; label: string; cls: string; confirm?: string }) {
  return (
    <AdminForm action={reviewAction} submit={label} buttonClassName={cls} confirm={confirm} inline className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="op" value={op} />
    </AdminForm>
  );
}

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireStaff();
  const { tab = "pending" } = await searchParams;
  const where = tab === "pending" ? { isApproved: false } : tab === "approved" ? { isApproved: true } : {};
  const [reviews, pending, approved] = await Promise.all([
    prisma.review.findMany({ where, orderBy: { createdAt: "desc" }, take: 100, include: { product: { select: { name: true, slug: true } }, user: { select: { id: true } } } }),
    prisma.review.count({ where: { isApproved: false } }),
    prisma.review.count({ where: { isApproved: true } }),
  ]);

  return (
    <div>
      <PageHeader title="Отзывы" subtitle="Отзыв появляется на сайте после публикации; в рейтинге товара учитываются только опубликованные" />
      <Tabs items={[
        { href: "/admin/reviews", label: "На модерации", count: pending, active: tab === "pending" },
        { href: "/admin/reviews?tab=approved", label: "Опубликованы", count: approved, active: tab === "approved" },
        { href: "/admin/reviews?tab=all", label: "Все", count: pending + approved, active: tab === "all" },
      ]} />
      {reviews.length === 0 ? <Empty>{tab === "pending" ? "Новых отзывов нет" : "Отзывов нет"}</Empty> : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id} className="rounded-studio border border-line bg-paper p-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="text-gold" aria-label={`Оценка ${r.rating} из 5`}>{"★".repeat(r.rating)}<span className="text-line">{"★".repeat(5 - r.rating)}</span></span>
                <b>{r.authorName}</b>
                {r.user ? <Link href={`/admin/customers/${r.user.id}`} className="text-xs text-clay hover:underline">клиент</Link> : <span className="text-xs text-muted">гость</span>}
                <span className="text-muted">{dateTime(r.createdAt)}</span>
                <Badge className={r.isApproved ? "bg-olive-pale text-olive-dark" : "bg-gold/20 text-ink"}>{r.isApproved ? "Опубликован" : "На модерации"}</Badge>
              </div>
              <Link href={`/ru/product/${r.product.slug}`} target="_blank" className="mt-1 block text-xs text-muted hover:text-clay">{r.product.name} ↗</Link>
              <p className="mt-2 whitespace-pre-line text-sm">{r.text}</p>
              <div className="mt-3 flex flex-wrap gap-4">
                {!r.isApproved && <Op id={r.id} op="approve" label="Опубликовать" cls="btn-primary px-4 py-2 text-sm" />}
                {r.isApproved && <Op id={r.id} op="hide" label="Снять с публикации" cls="btn-secondary px-4 py-2 text-sm" />}
                <Op id={r.id} op="delete" label="Удалить" cls="text-sm text-clay-dark hover:underline" confirm="Удалить отзыв безвозвратно?" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Общие элементы админки: заголовок страницы, карточка, плитка показателя, метка статуса, пустое состояние
import Link from "next/link";

export function PageHeader({ title, subtitle, actions, back }: { title: string; subtitle?: string; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && <Link href={back.href} className="text-sm text-muted hover:text-ink">← {back.label}</Link>}
        <h1 className="break-words font-display text-4xl [hyphens:auto]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ title, children, className = "", actions }: { title?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    // min-w-0: карточка в ячейке сетки не должна растягиваться широкой таблицей
    <section className={`min-w-0 rounded-studio border border-line bg-paper p-5 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-lg font-semibold">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

/** Плитка показателя: подпись, число, необязательная подсказка */
export function Stat({ label, value, hint, href }: { label: string; value: string; hint?: string; href?: string }) {
  const body = (
    <>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </>
  );
  const cls = "block rounded-studio border border-line bg-paper p-5";
  return href ? <Link href={href} className={`${cls} transition hover:border-ink`}>{body}</Link> : <div className={cls}>{body}</div>;
}

export function Badge({ children, className }: { children: React.ReactNode; className: string }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>{children}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-studio border border-dashed border-line p-8 text-center text-sm text-muted">{children}</p>;
}

/** Подпись над полем формы с необязательной подсказкой */
export function Field({ label, children, hint, className = "" }: { label: string; children: React.ReactNode; hint?: string; className?: string }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

/** Строка фильтров-вкладок со счётчиками */
export function Tabs({ items }: { items: { href: string; label: string; count?: number; active: boolean }[] }) {
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {items.map((t) => (
        <Link key={t.href} href={t.href} className={`rounded-full border px-3 py-1.5 text-sm ${t.active ? "border-ink bg-ink text-white" : "border-line bg-paper hover:border-ink"}`}>
          {t.label}{t.count !== undefined && <span className="ml-1 opacity-60">{t.count}</span>}
        </Link>
      ))}
    </div>
  );
}

/** Таблица с единым оформлением: шапка — массив заголовков, тело — строки */
export function Table({ head, children, minWidth = 720 }: { head: (string | { label: string; className?: string })[]; children: React.ReactNode; minWidth?: number }) {
  return (
    <div className="overflow-x-auto rounded-studio border border-line bg-paper">
      <table className="w-full text-left text-sm" style={{ minWidth }}>
        <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
          <tr>{head.map((h, i) => { const c = typeof h === "string" ? { label: h } : h; return <th key={i} className={`px-4 py-3 font-medium ${c.className ?? ""}`}>{c.label}</th>; })}</tr>
        </thead>
        <tbody className="divide-y divide-line/70">{children}</tbody>
      </table>
    </div>
  );
}

// «Хлебные крошки» с разметкой schema.org для поисковиков
import Link from "next/link";

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="breadcrumbs" className="mb-5 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5" itemScope itemType="https://schema.org/BreadcrumbList">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5" itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            {i > 0 && <span className="opacity-50">/</span>}
            {it.href ? <Link href={it.href} itemProp="item" className="hover:text-ink"><span itemProp="name">{it.label}</span></Link> : <span itemProp="name" className="text-ink">{it.label}</span>}
            <meta itemProp="position" content={String(i + 1)} />
          </li>
        ))}
      </ol>
    </nav>
  );
}

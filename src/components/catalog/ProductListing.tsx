// Общий список товаров: фильтры + сортировка + сетка + пагинация.
// Используется в категориях, поиске, брендах, акциях и новинках.
import { Suspense } from "react";
import { PackageSearch } from "lucide-react";
import { getDictionary, t } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { listProducts, parseFilters, PER_PAGE } from "@/lib/products";
import { ProductCard } from "../product/ProductCard";
import { FilterPanel } from "./FilterPanel";
import { SortSelect } from "./SortSelect";
import { Pagination } from "./Pagination";

type Props = {
  lang: Locale;
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
  query: Parameters<typeof listProducts>[0];
  hideBrandFilter?: boolean;
};

export async function ProductListing({ lang, basePath, searchParams, query, hideBrandFilter }: Props) {
  const dict = await getDictionary(lang);
  const c = dict.catalog;
  const filters = parseFilters(searchParams);
  const { items, total, pages, facets } = await listProducts(query, filters, lang);

  const sortOptions = [
    { value: "popular", label: c.sortPopular }, { value: "price_asc", label: c.sortPriceAsc }, { value: "price_desc", label: c.sortPriceDesc },
    { value: "new", label: c.sortNew }, { value: "discount", label: c.sortDiscount }, { value: "name", label: c.sortName },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <Suspense>
        <FilterPanel
          facets={facets} hideBrand={hideBrandFilter}
          labels={{ filters: c.filters, price: c.price, from: dict.common.from, to: dict.common.to, brand: c.brand, color: c.color, finish: c.finish, country: c.country, inStock: c.inStock, onlySale: c.onlySale, onlyNew: c.onlyNew, apply: c.apply, reset: c.reset, close: dict.common.close }}
        />
      </Suspense>

      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-sm text-muted">{c.products}: <strong className="text-ink">{total}</strong></p>
          <Suspense><SortSelect options={sortOptions} sortLabel={c.sort} perPageLabel={c.perPage} perPageOptions={[...PER_PAGE]} /></Suspense>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center rounded-studio border border-dashed border-line py-20 text-center">
            <PackageSearch size={40} strokeWidth={1.2} className="text-muted" />
            <p className="mt-4 font-display text-2xl">{c.nothingFound}</p>
            <p className="mt-2 text-sm text-muted">{t(c.nothingFoundHint)}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
            {items.map((p) => <ProductCard key={p.id} p={p} lang={lang} dict={dict} />)}
          </div>
        )}

        <Pagination page={Math.min(filters.page, pages)} pages={pages} basePath={basePath} params={searchParams} labels={{ prev: c.prev, next: c.next }} />
      </div>
    </div>
  );
}

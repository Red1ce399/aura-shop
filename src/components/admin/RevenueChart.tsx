// Выручка по дням — столбчатый график одной серии (без легенды).
// Столбцы: тонкие, скруглены сверху на 4px, стоят на базовой линии, зазор 2px; подпись — только у максимума;
// значение каждого дня — во всплывающей подсказке при наведении/фокусе; для скринридеров — таблица.
type Point = { label: string; full: string; value: number };

const fmt = (n: number) => new Intl.NumberFormat("ru-RU").format(n);

export function RevenueChart({ data }: { data: Point[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const maxIdx = data.findIndex((d) => d.value === max);
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <figure>
      <div className="relative h-48" aria-hidden>
        {/* Едва заметная сетка на половине высоты */}
        <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-line" />
        <div className="absolute inset-0 flex items-end gap-[2px] border-b border-ink/20">
          {data.map((d, i) => (
            <div key={d.full} tabIndex={0} className="group relative flex h-full flex-1 items-end outline-none">
              <div
                className="w-full rounded-t-[4px] bg-clay transition-opacity group-hover:opacity-80 group-focus:opacity-80"
                style={{ height: d.value ? `${Math.max(2, (d.value / max) * 100)}%` : 0 }}
              />
              {i === maxIdx && d.value > 0 && (
                <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 -translate-y-full whitespace-nowrap text-[11px] font-medium text-ink">{fmt(d.value)}</span>
              )}
              {/* Подсказка: область наведения — весь столбец по высоте, а не только закрашенная часть */}
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs text-white shadow group-hover:block group-focus:block">
                {d.full}: <b>{fmt(d.value)} сум</b>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex gap-[2px] text-[10px] text-muted" aria-hidden>
        {data.map((d, i) => <span key={d.full} className="flex-1 text-center">{i % 2 === 0 ? d.label : ""}</span>)}
      </div>
      <figcaption className="mt-3 text-xs text-muted">Всего за период: {fmt(total)} сум</figcaption>
      <table className="sr-only">
        <caption>Выручка по дням</caption>
        <thead><tr><th>День</th><th>Выручка, сум</th></tr></thead>
        <tbody>{data.map((d) => <tr key={d.full}><td>{d.full}</td><td>{d.value}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

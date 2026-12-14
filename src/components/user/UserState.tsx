"use client";
// Состояние посетителя для клиентских кнопок: избранное (у вошедшего) и сравнение (cookie).
// Данные приходят из корневого layout и обновляются после каждого действия (refresh в серверном действии).
import { createContext, useContext, useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { GitCompareArrows, Heart } from "lucide-react";
import { toggleCompareAction, toggleFavoriteAction } from "@/lib/actions/account";

type Labels = { toFavorites: string; inFavorites: string; toCompare: string; inCompare: string };
type State = { lang: string; favorites: string[]; compare: string[]; labels: Labels };

const Ctx = createContext<State>({ lang: "ru", favorites: [], compare: [], labels: { toFavorites: "", inFavorites: "", toCompare: "", inCompare: "" } });

export function UserStateProvider({ value, children }: { value: State; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

type Variant = "icon" | "full";

const iconCls = (active: boolean) =>
  `grid h-9 w-9 place-items-center rounded-full bg-paper/90 shadow-sm transition hover:scale-105 ${active ? "text-clay" : "text-ink/70 hover:text-ink"}`;
const fullCls = (active: boolean) =>
  `flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${active ? "border-clay bg-clay/10 text-clay-dark" : "border-line hover:border-ink"}`;

export function FavoriteButton({ productId, variant = "icon" }: { productId: string; variant?: Variant }) {
  const { lang, favorites, labels } = useContext(Ctx);
  const router = useRouter();
  const [, start] = useTransition();
  const [active, setActive] = useOptimistic(favorites.includes(productId));
  const label = active ? labels.inFavorites : labels.toFavorites;

  const toggle = () =>
    start(async () => {
      setActive(!active);
      const res = await toggleFavoriteAction(productId);
      // Избранное хранится в аккаунте: гостя отправляем на вход и возвращаем обратно
      if (res.needLogin) router.push(`/${lang}/login?next=${encodeURIComponent(location.pathname)}`);
    });

  return (
    <button type="button" onClick={toggle} aria-pressed={active} aria-label={label} title={label} className={variant === "icon" ? iconCls(active) : fullCls(active)}>
      <Heart size={variant === "icon" ? 16 : 15} className={active ? "fill-current" : ""} />
      {variant === "full" && label}
    </button>
  );
}

export function CompareButton({ productId, variant = "icon" }: { productId: string; variant?: Variant }) {
  const { compare, labels } = useContext(Ctx);
  const [, start] = useTransition();
  const [active, setActive] = useOptimistic(compare.includes(productId));
  const label = active ? labels.inCompare : labels.toCompare;

  const toggle = () => start(async () => { setActive(!active); await toggleCompareAction(productId); });

  return (
    <button type="button" onClick={toggle} aria-pressed={active} aria-label={label} title={label} className={variant === "icon" ? iconCls(active) : fullCls(active)}>
      <GitCompareArrows size={variant === "icon" ? 16 : 15} />
      {variant === "full" && label}
    </button>
  );
}

// Иллюстрация товара вместо фото: банка в цвет товара (материалы) или плашка с иконкой (инструмент).
import { Brush, Wrench } from "lucide-react";

const LIQUID_UNITS = ["л", "кг", "мл", "г"];

// Тёмный цвет текста на светлой банке и наоборот
function isLight(hex: string) {
  const h = hex.replace("#", "");
  if (h.length !== 6) return true;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 165;
}

export function ProductVisual({ swatch, unit, brand, label, size = "md" }: { swatch: string; unit: string | null; brand: string; label?: string; size?: "md" | "lg" }) {
  const big = size === "lg";
  if (unit && LIQUID_UNITS.includes(unit)) {
    const light = isLight(swatch);
    return (
      <svg viewBox="0 0 200 220" className={big ? "h-[78%] w-auto drop-shadow-xl" : "h-[72%] w-auto drop-shadow-lg"} aria-hidden>
        <defs>
          <linearGradient id="metal" x1="0" x2="1"><stop offset="0" stopColor="#d9d9d4" /><stop offset=".5" stopColor="#f5f5f1" /><stop offset="1" stopColor="#bdbdb6" /></linearGradient>
          <linearGradient id="shade" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".18" /><stop offset=".35" stopColor="#fff" stopOpacity=".12" /><stop offset="1" stopColor="#000" stopOpacity=".22" /></linearGradient>
        </defs>
        {/* Ручка */}
        <path d="M38 60 Q100 -8 162 60" fill="none" stroke="#9a9a94" strokeWidth="4" />
        {/* Корпус */}
        <rect x="30" y="52" width="140" height="160" rx="10" fill="url(#metal)" />
        <ellipse cx="100" cy="54" rx="70" ry="10" fill="#e8e8e3" stroke="#b8b8b1" />
        {/* Этикетка в цвет товара */}
        <rect x="30" y="80" width="140" height="104" fill={swatch} />
        <rect x="30" y="80" width="140" height="104" fill="url(#shade)" />
        <text x="100" y="122" textAnchor="middle" fontFamily="Georgia, serif" fontSize="22" fill={light ? "#171817" : "#fff"}>AURA</text>
        <text x="100" y="146" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="11" letterSpacing="2" fill={light ? "#171817" : "#fff"} opacity=".75">{brand.toUpperCase().slice(0, 16)}</text>
        {label && <text x="100" y="168" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="12" fontWeight="bold" fill={light ? "#171817" : "#fff"}>{label}</text>}
        <rect x="30" y="52" width="140" height="160" rx="10" fill="url(#shade)" opacity=".5" />
      </svg>
    );
  }
  const Icon = unit === "см" || unit === "мм" ? Brush : Wrench;
  return (
    <div className="grid aspect-square w-[58%] place-items-center rounded-[28%] shadow-lg" style={{ background: `linear-gradient(140deg, ${swatch}, #2b2c2a)` }}>
      <Icon className="h-1/2 w-1/2 text-white/90" strokeWidth={1.2} />
    </div>
  );
}

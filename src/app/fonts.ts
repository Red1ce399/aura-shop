// Шрифты: Inter — основной, Playfair Display — заголовки. Оба с кириллицей.
// Для китайского, японского, корейского и тайского браузер подставит системные шрифты.
import { Inter, Playfair_Display } from "next/font/google";

export const inter = Inter({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-sans", display: "swap" });
export const display = Playfair_Display({ subsets: ["latin", "cyrillic"], variable: "--font-display", display: "swap" });

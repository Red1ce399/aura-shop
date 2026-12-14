// Отдельный корневой layout админ-панели (только русский язык)
import type { Metadata } from "next";
import "../globals.css";
import { inter, display } from "../fonts";

export const metadata: Metadata = { title: "Админ-панель AURA", robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" data-scroll-behavior="smooth">
      <body className={`${inter.variable} ${display.variable} bg-pearl`}>{children}</body>
    </html>
  );
}

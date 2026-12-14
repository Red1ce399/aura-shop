// Иконка категории по имени из БД (поле Category.icon)
import { Brush, Building2, Droplet, Layers, PaintRoller, Pipette, Scroll, SprayCan, TreePine, Wrench, Package, type LucideProps } from "lucide-react";

const ICONS = { Brush, Building2, Droplet, Layers, PaintRoller, Pipette, Scroll, SprayCan, TreePine, Wrench };

export function CategoryIcon({ name, ...props }: { name: string | null } & Omit<LucideProps, "name">) {
  const Icon = (name && ICONS[name as keyof typeof ICONS]) || Package;
  return <Icon {...props} />;
}

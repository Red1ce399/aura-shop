// Любой несуществующий адрес внутри языка → локализованная страница 404
import { notFound } from "next/navigation";

export default function CatchAll() {
  notFound();
}

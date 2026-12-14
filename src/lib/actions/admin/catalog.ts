"use server";
// Каталог в админке: товары, фасовки (цены и остатки), массовая смена цен, категории, бренды.
// Все действия — только для ADMIN, каждое изменение пишется в журнал.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { Prisma, ProductStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assertStaff } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/log";
import { money as fmt } from "@/lib/admin/format";
import { getDescendantIds } from "@/lib/catalog";
import { bool, firstIssue, isUniqueError, money, opt, slugify, slugSchema, str, type FormState } from "@/lib/admin/form";

const admin = () => assertStaff(["ADMIN"]);
const refresh = () => revalidatePath("/admin", "layout");
const STATUSES: ProductStatus[] = ["DRAFT", "ACTIVE", "ARCHIVED"];

// ───────────── Товар ─────────────

const productSchema = z.object({
  name: z.string().min(2, "Название — минимум 2 символа").max(200),
  slug: slugSchema,
  sku: z.string().min(2, "Укажите артикул").max(40),
  brandId: z.string().min(1, "Выберите бренд"),
  categoryId: z.string().min(1, "Выберите категорию"),
  status: z.enum(STATUSES as [ProductStatus, ...ProductStatus[]]),
  sortOrder: z.coerce.number().int().min(0).max(100000),
});

// Строки характеристик: «code | Название | Значение | фильтр»
function parseAttributes(text: string) {
  const rows: { code: string; name: string; value: string; isFilterable: boolean; sortOrder: number }[] = [];
  for (const [i, line] of text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).entries()) {
    const [code, name, value, flag] = line.split("|").map((s) => s.trim());
    if (!code || !name || !value) return { error: `Строка ${i + 1} характеристик: нужно «код | название | значение»` };
    if (!/^[a-z0-9_]+$/.test(code)) return { error: `Строка ${i + 1}: код — латиница в нижнем регистре, цифры и _` };
    rows.push({ code, name, value, isFilterable: !!flag && /^(\+|да|yes|фильтр|filter)$/i.test(flag), sortOrder: i });
  }
  return { rows };
}

export async function saveProductAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const id = str(fd, "id");
  const name = str(fd, "name");
  const parsed = productSchema.safeParse({
    name, slug: str(fd, "slug") || slugify(name), sku: str(fd, "sku").toUpperCase(), brandId: str(fd, "brandId"),
    categoryId: str(fd, "categoryId"), status: str(fd, "status") || "DRAFT", sortOrder: str(fd, "sortOrder") || 0,
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const attrs = parseAttributes(str(fd, "attributes"));
  if ("error" in attrs) return { error: attrs.error };
  const images = str(fd, "images").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (images.some((u) => !/^(https?:\/\/|\/)/.test(u))) return { error: "Фото: каждая строка — ссылка, начинающаяся с https:// или /" };

  const data = {
    ...parsed.data,
    shortDescription: opt(fd, "shortDescription"), description: opt(fd, "description"), usage: opt(fd, "usage"),
    country: opt(fd, "country"), seoTitle: opt(fd, "seoTitle"), seoDescription: opt(fd, "seoDescription"),
    isNew: bool(fd, "isNew"), isFeatured: bool(fd, "isFeatured"), isTintable: bool(fd, "isTintable"), isProductOfDay: bool(fd, "isProductOfDay"),
  };

  try {
    if (!id) {
      // Новый товар создаётся сразу с первой фасовкой
      const v = z.object({ label: z.string().min(1, "Укажите фасовку, например «10 л»"), price: money, stock: z.coerce.number().int().min(0) })
        .safeParse({ label: str(fd, "variantLabel"), price: str(fd, "variantPrice"), stock: str(fd, "variantStock") || 0 });
      if (!v.success) return { error: firstIssue(v.error) };
      const created = await prisma.product.create({
        data: {
          ...data,
          variants: { create: { sku: `${data.sku}-1`, label: v.data.label, price: v.data.price, stock: v.data.stock, isDefault: true } },
          attributes: { create: attrs.rows },
          images: { create: images.map((url, i) => ({ url, alt: data.name, sortOrder: i })) },
        },
      });
      await logAdmin({ userId: staff.id, action: "CREATE", entity: "Product", entityId: created.id, summary: `Создан товар «${data.name}» (${data.sku})`, after: data });
      refresh();
      redirect(`/admin/products/${created.id}?created=1`);
    }

    const before = await prisma.product.findUnique({ where: { id }, include: { attributes: true, images: true } });
    if (!before) return { error: "Товар не найден" };
    // Переводы характеристик и подписи фото сохраняем, если строка не изменилась
    const trBy = new Map(before.attributes.map((a) => [`${a.code}|${a.value}`, a.translations]));
    const altBy = new Map(before.images.map((im) => [im.url, im.alt]));
    await prisma.$transaction([
      prisma.product.update({ where: { id }, data }),
      prisma.productAttribute.deleteMany({ where: { productId: id } }),
      prisma.productAttribute.createMany({ data: attrs.rows.map((a) => ({ ...a, productId: id, translations: (trBy.get(`${a.code}|${a.value}`) ?? undefined) as Prisma.InputJsonValue | undefined })) }),
      prisma.productImage.deleteMany({ where: { productId: id } }),
      prisma.productImage.createMany({ data: images.map((url, i) => ({ productId: id, url, alt: altBy.get(url) ?? data.name, sortOrder: i })) }),
    ]);
    const changed = (Object.keys(data) as (keyof typeof data)[]).filter((k) => before[k] !== data[k]);
    await logAdmin({
      userId: staff.id, action: before.status !== data.status ? (data.status === "ACTIVE" ? "PUBLISH" : "UNPUBLISH") : "UPDATE",
      entity: "Product", entityId: id, summary: `Товар «${data.name}»: изменены ${changed.length ? changed.join(", ") : "характеристики/фото"}`,
      before: Object.fromEntries(changed.map((k) => [k, before[k]])), after: Object.fromEntries(changed.map((k) => [k, data[k]])),
    });
  } catch (e) {
    if (isUniqueError(e)) return { error: "Такой адрес страницы или артикул уже занят" };
    throw e;
  }
  refresh();
  return { ok: true, message: "Товар сохранён" };
}

// ───────────── Фасовки ─────────────

const variantSchema = z.object({
  label: z.string().min(1, "Укажите фасовку").max(40),
  sku: z.string().min(2, "Укажите артикул фасовки").max(50),
  price: money,
  oldPrice: money.nullable(),
  stock: z.coerce.number().int("Остаток — целое число").min(0, "Остаток не может быть отрицательным").max(1_000_000),
  amount: z.coerce.number().positive().nullable(),
  unit: z.string().max(10).nullable(),
  sortOrder: z.coerce.number().int().min(0).max(1000),
});

function readVariant(fd: FormData) {
  return variantSchema.safeParse({
    label: str(fd, "label"), sku: str(fd, "sku").toUpperCase(), price: str(fd, "price"),
    oldPrice: opt(fd, "oldPrice"), stock: str(fd, "stock") || 0, amount: opt(fd, "amount"), unit: opt(fd, "unit"), sortOrder: str(fd, "sortOrder") || 0,
  });
}

export async function saveVariantAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const id = str(fd, "id");
  const parsed = readVariant(fd);
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const v = parsed.data;
  if (v.oldPrice !== null && v.oldPrice <= v.price) return { error: "Старая цена должна быть больше текущей (или оставьте пустой)" };
  const before = await prisma.productVariant.findUnique({ where: { id }, include: { product: { select: { name: true } } } });
  if (!before) return { error: "Фасовка не найдена" };
  const isDefault = bool(fd, "isDefault");

  try {
    await prisma.$transaction(async (tx) => {
      if (isDefault && !before.isDefault) await tx.productVariant.updateMany({ where: { productId: before.productId }, data: { isDefault: false } });
      await tx.productVariant.update({ where: { id }, data: { ...v, isDefault: isDefault || before.isDefault } });
      const who = `${before.product.name} ${v.label} (${v.sku})`;
      if (before.price !== v.price) {
        await tx.priceHistory.create({ data: { variantId: id, oldPrice: before.price, newPrice: v.price, changedBy: staff.id } });
        await logAdmin({ userId: staff.id, action: "PRICE_CHANGE", entity: "ProductVariant", entityId: id, summary: `Цена ${who}: ${fmt(before.price)} → ${fmt(v.price)}`, before: { price: before.price }, after: { price: v.price } }, tx);
      }
      if (before.stock !== v.stock) {
        await logAdmin({ userId: staff.id, action: "STOCK_CHANGE", entity: "ProductVariant", entityId: id, summary: `Остаток ${who}: ${before.stock} → ${v.stock}`, before: { stock: before.stock }, after: { stock: v.stock } }, tx);
      }
      const other = (["label", "sku", "oldPrice", "amount", "unit", "sortOrder"] as const).filter((k) => before[k] !== v[k]);
      if (other.length) await logAdmin({ userId: staff.id, action: "UPDATE", entity: "ProductVariant", entityId: id, summary: `Фасовка ${who}: изменены ${other.join(", ")}` }, tx);
    });
  } catch (e) {
    if (isUniqueError(e)) return { error: "Такой артикул фасовки уже есть" };
    throw e;
  }
  refresh();
  return { ok: true };
}

export async function addVariantAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const productId = str(fd, "productId");
  const parsed = readVariant(fd);
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { name: true, _count: { select: { variants: true } } } });
  if (!product) return { error: "Товар не найден" };
  try {
    const v = await prisma.productVariant.create({ data: { ...parsed.data, productId, isDefault: product._count.variants === 0 } });
    await logAdmin({ userId: staff.id, action: "CREATE", entity: "ProductVariant", entityId: v.id, summary: `${product.name}: добавлена фасовка ${v.label} за ${fmt(v.price)}` });
  } catch (e) {
    if (isUniqueError(e)) return { error: "Такой артикул фасовки уже есть" };
    throw e;
  }
  refresh();
  return { ok: true };
}

export async function deleteVariantAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const id = str(fd, "id");
  const v = await prisma.productVariant.findUnique({ where: { id }, include: { product: { select: { name: true, _count: { select: { variants: true } } } } } });
  if (!v) return { error: "Фасовка не найдена" };
  if (v.product._count.variants <= 1) return { error: "Нельзя удалить единственную фасовку — переведите товар в архив" };
  await prisma.$transaction(async (tx) => {
    await tx.cartItem.deleteMany({ where: { variantId: id } });
    await tx.productVariant.delete({ where: { id } });
    // Если удалили основную — основной становится первая оставшаяся
    if (v.isDefault) {
      const first = await tx.productVariant.findFirst({ where: { productId: v.productId }, orderBy: { sortOrder: "asc" } });
      if (first) await tx.productVariant.update({ where: { id: first.id }, data: { isDefault: true } });
    }
    await logAdmin({ userId: staff.id, action: "DELETE", entity: "ProductVariant", entityId: id, summary: `${v.product.name}: удалена фасовка ${v.label} (${v.sku})`, before: { price: v.price, stock: v.stock } }, tx);
  });
  refresh();
  return { ok: true };
}

// ───────────── Массовая смена цен ─────────────

async function bulkTargets(fd: FormData) {
  const scope = str(fd, "scope");
  const where: Prisma.ProductVariantWhereInput = { product: { status: { not: "ARCHIVED" } } };
  let label = "все товары";
  if (scope === "category") {
    const categoryId = str(fd, "categoryId");
    const cat = await prisma.category.findUnique({ where: { id: categoryId }, select: { name: true } });
    if (!cat) return { error: "Выберите категорию" };
    where.product = { status: { not: "ARCHIVED" }, categoryId: { in: await getDescendantIds(categoryId) } };
    label = `категория «${cat.name}»`;
  } else if (scope === "brand") {
    const brand = await prisma.brand.findUnique({ where: { id: str(fd, "brandId") }, select: { id: true, name: true } });
    if (!brand) return { error: "Выберите бренд" };
    where.product = { status: { not: "ARCHIVED" }, brandId: brand.id };
    label = `бренд ${brand.name}`;
  }
  const percent = Number(str(fd, "percent").replace(",", "."));
  if (!Number.isFinite(percent) || percent === 0 || percent < -90 || percent > 300) return { error: "Процент — число от −90 до 300, не ноль" };
  const step = [1, 100, 1000].includes(Number(str(fd, "round"))) ? Number(str(fd, "round")) : 100;
  const variants = await prisma.productVariant.findMany({ where, include: { product: { select: { name: true } } }, orderBy: [{ product: { name: "asc" } }, { sortOrder: "asc" }] });
  const changes = variants
    .map((v) => ({ v, newPrice: Math.max(step, Math.round((v.price * (1 + percent / 100)) / step) * step) }))
    .filter((c) => c.newPrice !== c.v.price);
  return { changes, label, percent };
}

export async function bulkPriceAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const t = await bulkTargets(fd);
  if ("error" in t) return { error: t.error };
  if (t.changes.length === 0) return { error: "Под условие не попала ни одна цена" };

  if (str(fd, "mode") !== "apply") {
    return {
      preview: { count: t.changes.length, rows: t.changes.slice(0, 12).map(({ v, newPrice }) => ({ label: `${v.product.name} · ${v.label}`, oldPrice: v.price, newPrice })) },
    };
  }

  await prisma.$transaction(async (tx) => {
    for (const { v, newPrice } of t.changes) {
      await tx.productVariant.update({ where: { id: v.id }, data: { price: newPrice, ...(v.oldPrice !== null && v.oldPrice <= newPrice ? { oldPrice: null } : {}) } });
    }
    await tx.priceHistory.createMany({ data: t.changes.map(({ v, newPrice }) => ({ variantId: v.id, oldPrice: v.price, newPrice, changedBy: staff.id })) });
    await logAdmin({
      userId: staff.id, action: "PRICE_CHANGE", entity: "ProductVariant", entityId: "bulk",
      summary: `Массовая смена цен: ${t.label}, ${t.percent > 0 ? "+" : ""}${t.percent}% — изменено ${t.changes.length} цен`,
      after: t.changes.map(({ v, newPrice }) => ({ sku: v.sku, from: v.price, to: newPrice })),
    }, tx);
  }, { timeout: 30_000 });
  refresh();
  return { ok: true, message: `Изменено цен: ${t.changes.length}` };
}

// ───────────── Категории ─────────────

const categorySchema = z.object({
  name: z.string().min(2, "Название — минимум 2 символа").max(120),
  slug: slugSchema,
  sortOrder: z.coerce.number().int().min(0).max(10000),
});

export async function saveCategoryAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const id = str(fd, "id");
  const name = str(fd, "name");
  const parsed = categorySchema.safeParse({ name, slug: str(fd, "slug") || slugify(name), sortOrder: str(fd, "sortOrder") || 0 });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const parentId = opt(fd, "parentId");

  if (parentId) {
    // Нельзя сделать категорию дочерней самой себе или своим потомкам; глубина — не больше 3 уровней
    if (id && (await getDescendantIds(id)).includes(parentId)) return { error: "Нельзя вложить категорию в саму себя или в её подкатегорию" };
    let depth = 1;
    for (let p: string | null = parentId; p; depth++) p = (await prisma.category.findUnique({ where: { id: p }, select: { parentId: true } }))?.parentId ?? null;
    const ownDepth = id ? await subtreeDepth(id) : 1;
    if (depth - 1 + ownDepth > 3) return { error: "Допускается не больше 3 уровней вложенности" };
  }

  const data = { ...parsed.data, parentId, isVisible: bool(fd, "isVisible"), icon: opt(fd, "icon"), description: opt(fd, "description"), seoText: opt(fd, "seoText") };
  try {
    if (id) {
      await prisma.category.update({ where: { id }, data });
      await logAdmin({ userId: staff.id, action: "UPDATE", entity: "Category", entityId: id, summary: `Категория «${data.name}» изменена` });
    } else {
      const c = await prisma.category.create({ data });
      await logAdmin({ userId: staff.id, action: "CREATE", entity: "Category", entityId: c.id, summary: `Создана категория «${data.name}»` });
    }
  } catch (e) {
    if (isUniqueError(e)) return { error: "Такой адрес категории уже занят" };
    throw e;
  }
  refresh();
  return { ok: true, message: "Сохранено" };
}

// Сколько уровней занимает ветка, начиная с категории (сама категория = 1)
async function subtreeDepth(id: string): Promise<number> {
  const children = await prisma.category.findMany({ where: { parentId: id }, select: { id: true } });
  if (!children.length) return 1;
  return 1 + Math.max(...(await Promise.all(children.map((c) => subtreeDepth(c.id)))));
}

export async function deleteCategoryAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const id = str(fd, "id");
  const c = await prisma.category.findUnique({ where: { id }, include: { _count: { select: { products: true, children: true, discounts: true } } } });
  if (!c) return { error: "Категория не найдена" };
  if (c._count.children) return { error: "Сначала удалите или перенесите подкатегории" };
  if (c._count.products) return { error: `В категории ${c._count.products} товаров — перенесите их` };
  if (c._count.discounts) return { error: "Категория используется в акциях или промокодах" };
  await prisma.category.delete({ where: { id } });
  await logAdmin({ userId: staff.id, action: "DELETE", entity: "Category", entityId: id, summary: `Удалена категория «${c.name}»` });
  refresh();
  return { ok: true };
}

// ───────────── Бренды ─────────────

export async function saveBrandAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const id = str(fd, "id");
  const name = str(fd, "name");
  const parsed = z.object({ name: z.string().min(2, "Название — минимум 2 символа").max(80), slug: slugSchema })
    .safeParse({ name, slug: str(fd, "slug") || slugify(name) });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const logoUrl = opt(fd, "logoUrl");
  if (logoUrl && !/^(https?:\/\/|\/)/.test(logoUrl)) return { error: "Логотип — ссылка, начинающаяся с https:// или /" };
  const data = { ...parsed.data, country: opt(fd, "country"), description: opt(fd, "description"), logoUrl };
  try {
    if (id) {
      await prisma.brand.update({ where: { id }, data });
      await logAdmin({ userId: staff.id, action: "UPDATE", entity: "Brand", entityId: id, summary: `Бренд ${data.name} изменён` });
    } else {
      const b = await prisma.brand.create({ data });
      await logAdmin({ userId: staff.id, action: "CREATE", entity: "Brand", entityId: b.id, summary: `Создан бренд ${data.name}` });
    }
  } catch (e) {
    if (isUniqueError(e)) return { error: "Бренд с таким названием или адресом уже есть" };
    throw e;
  }
  refresh();
  return { ok: true, message: "Сохранено" };
}

export async function deleteBrandAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await admin();
  const id = str(fd, "id");
  const b = await prisma.brand.findUnique({ where: { id }, include: { _count: { select: { products: true, discounts: true } } } });
  if (!b) return { error: "Бренд не найден" };
  if (b._count.products) return { error: `У бренда ${b._count.products} товаров — сначала перенесите их` };
  if (b._count.discounts) return { error: "Бренд используется в акциях или промокодах" };
  await prisma.brand.delete({ where: { id } });
  await logAdmin({ userId: staff.id, action: "DELETE", entity: "Brand", entityId: id, summary: `Удалён бренд ${b.name}` });
  refresh();
  return { ok: true };
}

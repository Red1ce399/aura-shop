"use server";
// Отправка отзыва. Отзыв сохраняется неопубликованным — его одобряет модератор в админке.
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import type { FormState } from "./forms";

const reviewSchema = z.object({
  productId: z.string().min(1),
  authorName: z.string().trim().min(2).max(60),
  rating: z.coerce.number().int().min(1).max(5),
  text: z.string().trim().min(10).max(2000),
});

export async function submitReviewAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: "invalid" };
  const exists = await prisma.product.findUnique({ where: { id: parsed.data.productId }, select: { id: true } });
  if (!exists) return { ok: false, error: "invalid" };
  // Отзыв вошедшего пользователя привязывается к аккаунту
  const user = await getCurrentUser();
  await prisma.review.create({ data: { ...parsed.data, userId: user?.id ?? null, isApproved: false } });
  return { ok: true };
}

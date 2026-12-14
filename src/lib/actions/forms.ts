"use server";
// Серверные действия для простых форм: подписка и обратный звонок.
import { prisma } from "@/lib/db";
import { callbackSchema, subscribeSchema } from "@/lib/validation";

export type FormState = { ok: boolean; error?: string } | null;

export async function subscribeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = subscribeSchema.safeParse({ contact: formData.get("contact") });
  if (!parsed.success) return { ok: false, error: "invalid" };
  // upsert — повторная подписка не считается ошибкой
  await prisma.subscriber.upsert({ where: { contact: parsed.data.contact }, update: {}, create: { contact: parsed.data.contact } });
  return { ok: true };
}

export async function callbackAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = callbackSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    topic: formData.get("topic") || undefined,
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "invalid" };
  await prisma.callbackRequest.create({ data: parsed.data });
  return { ok: true };
}

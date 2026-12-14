"use client";
// Форма отзыва со звёздной оценкой
import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReviewAction } from "@/lib/actions/reviews";
import type { FormState } from "@/lib/actions/forms";

type Labels = { writeReview: string; yourName: string; yourRating: string; yourReview: string; sendReview: string; reviewSent: string };

export function ReviewForm({ productId, labels }: { productId: string; labels: Labels }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitReviewAction, null);
  const [rating, setRating] = useState(5);
  if (state?.ok) return <p className="rounded-xl bg-olive-pale p-4 text-sm text-olive-dark">{labels.reviewSent}</p>;

  return (
    <form action={action} className="space-y-3 rounded-studio border border-line bg-paper p-6">
      <p className="font-display text-2xl">{labels.writeReview}</p>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />
      <div className="flex items-center gap-1" aria-label={labels.yourRating}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n}`}>
            <Star size={24} className={n <= rating ? "fill-gold text-gold" : "text-line"} />
          </button>
        ))}
      </div>
      <input name="authorName" required minLength={2} maxLength={60} placeholder={labels.yourName} className="field" />
      <textarea name="text" required minLength={10} maxLength={2000} rows={4} placeholder={labels.yourReview} className="field resize-y" />
      <button disabled={pending} className="btn-primary">{labels.sendReview}</button>
    </form>
  );
}

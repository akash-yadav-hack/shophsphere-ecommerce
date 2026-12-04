"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ReviewForm({ slug, canReview }: { slug: string; canReview: boolean }) {
  const router = useRouter();
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  if (!canReview) {
    return <p className="text-sm text-[#6E6A65]">Sign in to write a review.</p>;
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!comment.trim()) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("rating", rating);
      formData.append("comment", comment.trim());
      if (image) formData.append("image", image);

      const res = await fetch(`/api/products/${slug}/reviews`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        toast.error(data?.error ?? "Could not submit review");
        return;
      }

      setComment("");
      setRating("5");
      setImage(null);
      form.reset();
      toast.success("Review submitted");
      router.refresh();
    } catch (error) {
      console.error("[review-form] submit failed:", error);
      toast.error("Could not submit review");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 border-t border-[#E5E0D8] pt-6">
      <div className="space-y-2">
        <Label htmlFor="rating" className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Rating</Label>
        <select
          id="rating"
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className="h-11 w-full border border-[#E5E0D8] bg-transparent px-3 text-sm text-[#141414] outline-none focus:border-[#A68A64]"
        >
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={r}>
              {r} / 5
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="comment" className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Comment</Label>
        <Textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience..."
          required
          minLength={1}
          className="border-[#E5E0D8] bg-transparent text-[#141414]"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="image" className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Product image (optional)</Label>
        <Input
          id="image"
          name="image"
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] ?? null)}
          className="border-[#E5E0D8] bg-transparent text-[#141414]"
        />
        <p className="text-[11px] uppercase tracking-[0.08em] text-[#6E6A65]">Optional. JPG/PNG/WebP, max 5MB.</p>
      </div>
      <Button type="submit" disabled={loading || !comment.trim()} className="bg-[#141414] text-white hover:bg-[#141414]/90">
        {loading ? "Submitting..." : "Submit review"}
      </Button>
    </form>
  );
}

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
    return <p className="text-sm text-muted-foreground">Sign in to write a review.</p>;
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!comment.trim()) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("rating", rating);
    formData.append("comment", comment.trim());
    if (image) formData.append("image", image);

    const res = await fetch(`/api/products/${slug}/reviews`, {
      method: "POST",
      body: formData,
    });
    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      toast.error(data?.error ?? "Could not submit review");
      return;
    }

    setComment("");
    setRating("5");
    setImage(null);
    e.currentTarget.reset();
    toast.success("Review submitted");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-3 border-t pt-4">
      <div className="space-y-2">
        <Label htmlFor="rating">Rating</Label>
        <select
          id="rating"
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
        >
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={r}>
              {r} / 5
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="comment">Comment</Label>
        <Textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience..."
          required
          minLength={1}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="image">Product image (optional)</Label>
        <Input
          id="image"
          name="image"
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] ?? null)}
        />
        <p className="text-xs text-muted-foreground">Optional. JPG/PNG/WebP, max 5MB. Uploaded to ImageKit.</p>
      </div>
      <Button type="submit" disabled={loading || !comment.trim()}>
        {loading ? "Submitting..." : "Submit review"}
      </Button>
    </form>
  );
}

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { sileo } from "sileo";
import { deleteReview, setReviewStatus } from "@/services/admin-content.service";
import { getAllReviews, updateReview } from "@/services/reviews.service";
import type { Review, ReviewStatus } from "@/types/review";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Textarea } from "@/components/ui/input";

const statusStyles: Record<ReviewStatus, string> = {
  pending: "bg-bg-tertiary text-label-secondary",
  approved: "bg-label text-bg",
  rejected: "bg-bg-tertiary text-label-tertiary",
};

export default function AdminReviewsPage() {
  const [items, setItems] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | ReviewStatus>("all");
  const [replying, setReplying] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyError, setReplyError] = useState("");

  const load = async () => {
    try {
      setItems(await getAllReviews());
    } catch (e) {
      sileo.error({ title: "Could not load reviews", description: e instanceof Error ? e.message : "Try again." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(load);
  }, []);

  const changeStatus = async (id: string, status: ReviewStatus) => {
    try {
      await setReviewStatus(id, status);
      sileo.success({ title: `Review ${status}` });
      await load();
    } catch (e) {
      sileo.error({ title: "Could not update review", description: e instanceof Error ? e.message : "Try again." });
    }
  };

  const toggleFeatured = async (review: Review) => {
    try {
      await updateReview(review.id, { featured: !review.featured });
      await load();
    } catch (e) {
      sileo.error({ title: "Could not update review", description: e instanceof Error ? e.message : "Try again." });
    }
  };

  const saveReply = async (id: string) => {
    if (!replyText.trim()) {
      setReplyError("Write a reply before saving.");
      return;
    }
    try {
      await updateReview(id, { reply: replyText.trim() });
      sileo.success({ title: "Reply saved" });
      setReplying(null);
      setReplyText("");
      setReplyError("");
      await load();
    } catch (e) {
      sileo.error({ title: "Could not save reply", description: e instanceof Error ? e.message : "Try again." });
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this review permanently?")) return;
    try {
      await deleteReview(id);
      sileo.success({ title: "Review deleted" });
      await load();
    } catch (e) {
      sileo.error({ title: "Could not delete review", description: e instanceof Error ? e.message : "Try again." });
    }
  };

  const visible = filter === "all" ? items : items.filter((item) => item.status === filter);
  const counts = {
    all: items.length,
    pending: items.filter((item) => item.status === "pending").length,
    approved: items.filter((item) => item.status === "approved").length,
    rejected: items.filter((item) => item.status === "rejected").length,
  };

  return (
    <AdminShell title="Reviews" subtitle="Approve, reject, reply to and remove traveller reviews.">
      <div className="mb-6 flex flex-wrap gap-2">
        {(["all", "pending", "approved", "rejected"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-md px-4 py-2 text-caption font-semibold capitalize ${filter === key ? "bg-label text-bg" : "bg-bg-tertiary text-label-secondary hover:text-label"}`}
          >
            {key} ({counts[key]})
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        {loading ? (
          <div className="surface-card p-8 text-center text-callout text-label-tertiary">Loading…</div>
        ) : visible.length === 0 ? (
          <div className="surface-card flex flex-col items-center gap-3 p-10 text-center">
            <Icon name="RiStarLine" size={28} className="text-label-tertiary" />
            <h2 className="text-headline">No reviews here</h2>
            <p className="max-w-sm text-callout text-label-secondary">New traveller reviews will show up here for moderation.</p>
          </div>
        ) : (
          visible.map((review) => (
            <article key={review.id} className="surface-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  {review.photoUrl ? (
                    <Image src={review.photoUrl} alt={review.name} width={44} height={44} className="size-11 rounded-md object-cover" unoptimized />
                  ) : (
                    <span className="grid size-11 place-items-center rounded-md bg-bg-tertiary text-label-secondary">
                      <Icon name="RiUser3Line" size={20} />
                    </span>
                  )}
                  <div>
                    <p className="text-headline">{review.name || "Anonymous traveller"}</p>
                    <p className="text-caption text-label-secondary">
                      {"★".repeat(Math.min(5, Math.max(0, review.rating)))} · {new Date(review.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                </div>
                <span className={`rounded-md px-3 py-1 text-caption font-semibold capitalize ${statusStyles[review.status]}`}>
                  {review.status}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <h3 className="text-headline">{review.title}</h3>
                {review.tripSlug && (
                  <Link
                    href={`/review/${review.tripSlug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-md border border-separator px-2 py-1 text-[11px] text-label-secondary hover:text-label"
                  >
                    <Icon name="RiStarLine" size={12} /> Review page
                  </Link>
                )}
              </div>
              <p className="mt-1 text-callout text-label-secondary">{review.text}</p>

              {review.reply && (
                <div className="mt-4 rounded-md bg-bg-secondary p-4">
                  <p className="text-caption font-semibold text-label">StepMark reply</p>
                  <p className="mt-1 text-callout text-label-secondary">{review.reply}</p>
                </div>
              )}

              {replying === review.id && (
                <div className="mt-4 flex flex-col gap-2">
                  <Textarea
                    label="Your reply"
                    value={replyText}
                    error={replyError}
                    onChange={(e) => { setReplyText(e.target.value); setReplyError(""); }}
                    placeholder="Write a reply…"
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => void saveReply(review.id)}>Save reply</Button>
                    <Button size="sm" variant="plain" onClick={() => setReplying(null)}>Cancel</Button>
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap gap-2">
                {review.status !== "approved" && (
                  <Button size="sm" onClick={() => void changeStatus(review.id, "approved")}>Approve</Button>
                )}
                {review.status !== "rejected" && (
                  <Button size="sm" variant="plain" onClick={() => void changeStatus(review.id, "rejected")}>Reject</Button>
                )}
                <Button
                  size="sm"
                  variant="plain"
                  onClick={() => {
                    setReplying(review.id);
                    setReplyText(review.reply ?? "");
                    setReplyError("");
                  }}
                >
                  {review.reply ? "Edit reply" : "Reply"}
                </Button>
                <Button size="sm" variant="plain" onClick={() => void toggleFeatured(review)}>
                  {review.featured ? "Unfeature" : "Feature"}
                </Button>
                <Button size="sm" variant="plain" onClick={() => void remove(review.id)}>Delete</Button>
              </div>
            </article>
          ))
        )}
      </div>
    </AdminShell>
  );
}

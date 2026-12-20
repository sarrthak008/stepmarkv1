"use client";

import { useRef, useState } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input, Select, Textarea } from "@/components/ui/input";
import { StarRating } from "./star-rating";

export type ReviewTripOption = { id: string; slug: string; title: string };

export const ReviewForm = ({
  trip,
  trips = [],
}: {
  trip?: ReviewTripOption | null;
  trips?: ReviewTripOption[];
}) => {
  const [rating, setRating] = useState(0);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [doneName, setDoneName] = useState("");
  const submittingRef = useRef(false);
  const submissionRef = useRef("");

  const needsTrip = !trip && trips.length > 0;
  const activeTrip = trip ?? trips.find((item) => item.id === selectedId) ?? null;

  const ensureSubmissionId = (): string => {
    if (!submissionRef.current) {
      submissionRef.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
    return submissionRef.current;
  };

  const submit = async () => {
    if (submittingRef.current) return;

    const message =
      rating === 0
        ? "Choose a star rating."
        : name.trim().length < 2
          ? "Enter your name."
          : title.trim().length < 3
            ? "Add a short title."
            : text.trim().length < 10
              ? "Tell us a little more about your experience."
              : needsTrip && !activeTrip
                ? "Select the trip you travelled on."
                : "";
    if (message) {
      setError(message);
      return;
    }
    if (!activeTrip) {
      setError("This review needs a trip. Please open a trip review link.");
      return;
    }

    setError("");
    submittingRef.current = true;
    setSending(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          title: title.trim(),
          text: text.trim(),
          name: name.trim(),
          tripId: activeTrip.id,
          tripSlug: activeTrip.slug,
          honeypot,
          submissionId: ensureSubmissionId(),
        }),
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(body.error ?? "Could not send your review.");
      setDoneName(name.trim());
      sileo.success({ title: "Review sent", description: "Thanks — it will appear after approval." });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      submittingRef.current = false;
      setSending(false);
    }
  };

  if (doneName) {
    return (
      <div className="animate-review-in surface-card flex flex-col items-center gap-4 p-10 text-center">
        <span className="grid size-14 place-items-center rounded-md bg-label text-bg">
          <Icon name="RiCheckboxCircleLine" size={28} />
        </span>
        <h2 className="text-title-3">Thank you, {doneName}</h2>
        <p className="max-w-md text-callout text-label-secondary">
          Your review has been saved. It will appear on the website once our team approves it.
        </p>
      </div>
    );
  }

  return (
    <div className="surface-card p-5 sm:p-7">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-md bg-bg-tertiary text-label">
          <Icon name="RiStarLine" size={20} />
        </span>
        <div>
          <h2 className="text-headline">{trip ? `Review ${trip.title}` : "Share your experience"}</h2>
          <p className="text-caption text-label-secondary">Your name and rating are shown with your review.</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-5">
        <div className="animate-review-in flex flex-col gap-2" style={{ animationDelay: "40ms" }}>
          <p className="text-[13px] font-medium text-label">Your rating *</p>
          <StarRating value={rating} onChange={setRating} size={30} label="Your rating" />
        </div>

        {needsTrip && (
          <div className="animate-review-in" style={{ animationDelay: "80ms" }}>
            <Select
              label="Which trip did you travel on? *"
              value={selectedId}
              onChange={(e) => { setSelectedId(e.target.value); setError(""); }}
              options={trips.map((item) => ({ label: item.title, value: item.id }))}
              placeholder="Select a trip"
            />
          </div>
        )}

        <div className="animate-review-in grid gap-5 sm:grid-cols-2" style={{ animationDelay: "120ms" }}>
          <Input
            label="Your name *"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(""); }}
            placeholder="e.g. Ananya S."
            autoComplete="name"
          />
          <Input
            label="Review title *"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setError(""); }}
            placeholder="An unforgettable trek"
            maxLength={120}
          />
        </div>

        <div className="animate-review-in" style={{ animationDelay: "160ms" }}>
          <Textarea
            label="Your review *"
            value={text}
            onChange={(e) => { setText(e.target.value); setError(""); }}
            rows={5}
            maxLength={2000}
            placeholder="What did you enjoy? How was the guide, food, stay and planning?"
            helper={`${text.length} / 2000 characters`}
          />
        </div>

        <div className="hidden" aria-hidden>
          <label htmlFor="review-honeypot">Leave this empty</label>
          <input id="review-honeypot" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </div>

        {error && (
          <p role="alert" className="animate-error-shake rounded-md border border-separator bg-bg-secondary px-3 py-2 text-[13px] text-danger">
            {error}
          </p>
        )}

        <div className="animate-review-in flex flex-wrap items-center gap-3" style={{ animationDelay: "200ms" }}>
          <Button onClick={() => void submit()} loading={sending} iconRight="RiSendPlaneLine">
            Send review
          </Button>
          <p className="text-[12px] text-label-tertiary">Reviews are published after a quick approval.</p>
        </div>
      </div>
    </div>
  );
};

"use client";

import { useEffect, useState } from "react";
import { sileo } from "sileo";
import { getNavTripTypes } from "@/config/trip-types.config";
import { slugify } from "@/lib/utils";
import { deleteTrip, listAllTrips, saveTrip } from "@/services/admin-content.service";
import type { Trip } from "@/types/trip";
import { AdminShell } from "@/components/admin/admin-shell";
import { ImageField } from "@/components/admin/image-field";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { ReviewQr } from "@/components/admin/review-qr";

const blank = (): Partial<Trip> => ({
  title: "",
  slug: "",
  typeId: "trekking",
  subTypeId: "",
  summary: "",
  location: "",
  difficulty: "",
  price: 0,
  seatsTotal: 0,
  seatsAvailable: 0,
  images: [],
  days: [],
  batches: [],
  inclusions: [],
  exclusions: [],
  thingsToCarry: [],
  faqs: [],
  tags: [],
  status: "published",
  isTrending: false,
  isFeatured: false,
  heroPinned: false,
});

const parseLines = (value: string): string[] =>
  value.split("\n").map((line) => line.trim()).filter(Boolean);

export default function AdminTripsPage() {
  const [items, setItems] = useState<Trip[]>([]);
  const [editing, setEditing] = useState<Partial<Trip> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const types = getNavTripTypes();

  const load = async () => {
    try {
      setItems(await listAllTrips());
    } catch (e) {
      sileo.error({ title: "Could not load trips", description: e instanceof Error ? e.message : "Try again." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(load);
  }, []);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (draft: Partial<Trip>): Record<string, string> => {
    const next: Record<string, string> = {};
    if (!draft.title?.trim()) next.title = "Title is required.";
    if (!draft.slug?.trim()) next.slug = "Slug is required.";
    if (!draft.typeId?.trim()) next.typeId = "Trip type is required.";
    if (!draft.location?.trim()) next.location = "Location is required.";
    if (!draft.summary?.trim()) next.summary = "Summary is required.";
    if (!draft.itineraryHtml?.trim() && (draft.days ?? []).length === 0) next.itineraryHtml = "Add a trip plan or itinerary.";
    const price = Number(draft.price ?? 0);
    if (!Number.isFinite(price) || price < 0) next.price = "Price must be 0 or more.";
    const seats = Number(draft.seatsTotal ?? 0);
    if (!Number.isFinite(seats) || seats < 0) next.seatsTotal = "Seats must be 0 or more.";
    if ((draft.images ?? []).length === 0) next.images = "Add at least one image.";
    return next;
  };

  const save = async () => {
    if (!editing) return;
    const nextErrors = validate(editing);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      sileo.error({ title: "Please fix the form", description: "Some required fields are missing or invalid." });
      return;
    }
    setSaving(true);
    try {
      await saveTrip({
        ...editing,
        price: Number(editing.price ?? 0),
        seatsTotal: Number(editing.seatsTotal ?? 0),
        seatsAvailable: Number(editing.seatsAvailable ?? editing.seatsTotal ?? 0),
        createdBy: editing.createdBy || "admin",
      });
      sileo.success({ title: "Trip saved", description: editing.status === "published" ? "Published and visible on the website." : "Saved as draft." });
      setEditing(null);
      setErrors({});
      await load();
    } catch (e) {
      sileo.error({ title: "Could not save trip", description: e instanceof Error ? e.message : "Try again." });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this trip permanently?")) return;
    try {
      await deleteTrip(id);
      sileo.success({ title: "Trip deleted" });
      await load();
    } catch (e) {
      sileo.error({ title: "Could not delete trip", description: e instanceof Error ? e.message : "Try again." });
    }
  };

  const selectedType = types.find((type) => type.slug === editing?.typeId || type.id === editing?.typeId);

  return (
    <AdminShell
      title="Trips"
      subtitle="Create and manage trips, trip plans, batches and images."
      action={<Button icon="RiAddLine" onClick={() => setEditing(blank())}>Add trip</Button>}
    >
      {editing && (
        <div className="surface-card mb-6 grid gap-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-label">{editing.id ? "Edit trip" : "New trip"}</h2>
              <p className="text-[13px] text-label-secondary">Fields marked * are required.</p>
            </div>
            <button type="button" aria-label="Close editor" onClick={() => { setEditing(null); setErrors({}); }} className="grid size-9 place-items-center rounded-md border border-separator text-label-secondary hover:bg-bg-secondary">
              <Icon name="RiCloseLine" size={18} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Title *" error={errors.title} value={editing.title ?? ""} onChange={(e) => { setEditing({ ...editing, title: e.target.value, slug: editing.slug || slugify(e.target.value) }); setErrors((p) => ({ ...p, title: "" })); }} />
            <Input label="Slug *" error={errors.slug} value={editing.slug ?? ""} onChange={(e) => { setEditing({ ...editing, slug: slugify(e.target.value) }); setErrors((p) => ({ ...p, slug: "" })); }} />
            <Select
              label="Trip type *"
              error={errors.typeId}
              value={editing.typeId ?? ""}
              onChange={(e) => { setEditing({ ...editing, typeId: e.target.value, subTypeId: "" }); setErrors((p) => ({ ...p, typeId: "" })); }}
              options={types.map((type) => ({ label: type.label, value: type.slug }))}
            />
            <Select
              label="Sub type"
              value={editing.subTypeId ?? ""}
              onChange={(e) => setEditing({ ...editing, subTypeId: e.target.value })}
              options={(selectedType?.subTypes ?? []).map((sub) => ({ label: sub.label, value: sub.slug }))}
              placeholder="Select sub type"
            />
            <Input label="Location *" error={errors.location} value={editing.location ?? ""} onChange={(e) => { setEditing({ ...editing, location: e.target.value }); setErrors((p) => ({ ...p, location: "" })); }} />
            <Input label="Difficulty" value={editing.difficulty ?? ""} onChange={(e) => setEditing({ ...editing, difficulty: e.target.value })} placeholder="Easy / Moderate / Hard" />
            <Input label="Price per person (INR) *" error={errors.price} type="number" min={0} value={editing.price ?? 0} onChange={(e) => { setEditing({ ...editing, price: Number(e.target.value) }); setErrors((p) => ({ ...p, price: "" })); }} />
            <Input
              label="Total seats"
              error={errors.seatsTotal}
              type="number"
              min={0}
              value={editing.seatsTotal ?? 0}
              onChange={(e) => { const v = Number(e.target.value); setEditing({ ...editing, seatsTotal: v, seatsAvailable: editing.seatsAvailable ?? v }); setErrors((p) => ({ ...p, seatsTotal: "" })); }}
            />
          </div>

          <Textarea label="Summary *" error={errors.summary} value={editing.summary ?? ""} onChange={(e) => { setEditing({ ...editing, summary: e.target.value }); setErrors((p) => ({ ...p, summary: "" })); }} rows={3} />
          <RichTextEditor
            label="Trip plan / itinerary *"
            value={editing.itineraryHtml ?? ((editing.days ?? []).length ? (editing.days ?? []).map((d) => `<p>${d.title}</p>`).join("") : "")}
            error={errors.itineraryHtml}
            onChange={(html, json: unknown) => {
              setEditing({
                ...editing,
                itineraryHtml: html,
                itineraryJson: JSON.stringify(json),
                days: html && html !== "<p></p>"
                  ? [{ id: "day-1", title: "Itinerary", html, order: 1 }]
                  : [],
              });
              setErrors((p) => ({ ...p, itineraryHtml: "" }));
            }}
          />
          <Textarea
            label="Batches (one per line: start|end|seats, e.g. 2026-12-20|2026-12-24|12)"
            rows={3}
            value={(editing.batches ?? []).map((batch) => `${batch.start}|${batch.end}|${batch.seatsAvailable}`).join("\n")}
            onChange={(e) =>
              setEditing({
                ...editing,
                batches: parseLines(e.target.value).flatMap((line, index) => {
                  const [start = "", end = "", seats = "0"] = line.split("|").map((part) => part.trim());
                  if (!start || !end) return [];
                  return [{ id: `batch-${index + 1}`, start, end, seatsAvailable: Number(seats) || 0 }];
                }),
              })
            }
          />
          <Textarea label="Inclusions (one per line)" value={(editing.inclusions ?? []).join("\n")} onChange={(e) => setEditing({ ...editing, inclusions: parseLines(e.target.value) })} />
          <Textarea label="Exclusions (one per line)" value={(editing.exclusions ?? []).join("\n")} onChange={(e) => setEditing({ ...editing, exclusions: parseLines(e.target.value) })} />
          <Textarea label="Things to carry (one per line)" value={(editing.thingsToCarry ?? []).join("\n")} onChange={(e) => setEditing({ ...editing, thingsToCarry: parseLines(e.target.value) })} />

          <div>
            <ImageField label="Trip gallery *" value={editing.images ?? []} onChange={(urls) => { setEditing({ ...editing, images: urls }); setErrors((p) => ({ ...p, images: "" })); }} folder="trips" multiple />
            {errors.images && <p className="mt-1 text-[12px] text-danger">{errors.images}</p>}
          </div>

          <div className="flex flex-wrap gap-6">
            <Checkbox id="trip-published" label="Published (visible on website)" checked={editing.status === "published"} onChange={(value) => setEditing({ ...editing, status: value ? "published" : "draft" })} />
            <Checkbox id="trip-trending" label="Trending" checked={Boolean(editing.isTrending)} onChange={(value) => setEditing({ ...editing, isTrending: value })} />
            <Checkbox id="trip-featured" label="Featured" checked={Boolean(editing.isFeatured)} onChange={(value) => setEditing({ ...editing, isFeatured: value })} />
            <Checkbox id="trip-hero-pinned" label="Pin on homepage hero" checked={Boolean(editing.heroPinned)} onChange={(value) => setEditing({ ...editing, heroPinned: value })} />
          </div>

          <div className="flex gap-3">
            <Button onClick={() => void save()} loading={saving}>Save trip</Button>
            <Button variant="plain" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-md border border-separator">
        <table className="w-full text-left text-caption">
          <thead className="bg-bg-secondary text-label-secondary">
            <tr><th className="p-4">Title</th><th className="p-4">Type</th><th className="p-4">Status</th><th className="p-4">Review QR</th><th className="p-4">Actions</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="p-6 text-center text-label-tertiary">Loading…</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={5} className="p-6 text-center text-label-tertiary">No trips yet. Add your first trip.</td></tr>
            ) : (
              items.map((trip) => (
                <tr key={trip.id} className="border-t border-separator">
                  <td className="p-4 text-headline">{trip.title}</td>
                  <td className="p-4">{trip.typeId}{trip.subTypeId ? ` / ${trip.subTypeId}` : ""}</td>
                  <td className="p-4">
                    <span>{trip.status}</span>
                    {trip.heroPinned && <span className="ms-2 rounded-md bg-bg-tertiary px-2 py-0.5 text-[11px] text-label-secondary">hero</span>}
                  </td>
                  <td className="p-4">
                    <ReviewQr slug={trip.slug} size={72} />
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Button variant="plain" size="sm" onClick={() => setEditing({ ...trip })}>Edit</Button>
                      <Button variant="plain" size="sm" onClick={() => void remove(trip.id)}>Delete</Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

"use client";

import { useEffect, useState } from "react";
import { sileo } from "sileo";
import { slugify } from "@/lib/utils";
import { deleteStay, listAllStays, saveStay } from "@/services/admin-content.service";
import type { Stay, StayCategory } from "@/types/stay";
import { AdminShell } from "@/components/admin/admin-shell";
import { ImageField } from "@/components/admin/image-field";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";

const categories: StayCategory[] = ["Budget", "Luxury", "Resort & Villa", "Homestay", "Adventure Camp", "Farm Stay"];

const blank = (): Partial<Stay> => ({
  name: "",
  slug: "",
  category: "Budget",
  location: "",
  summary: "",
  description: "",
  amenities: [],
  images: [],
  rooms: [],
  status: "published",
});

const parseLines = (value: string): string[] =>
  value.split("\n").map((line) => line.trim()).filter(Boolean);

export default function AdminStaysPage() {
  const [items, setItems] = useState<Stay[]>([]);
  const [editing, setEditing] = useState<Partial<Stay> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setItems(await listAllStays());
    } catch (e) {
      sileo.error({ title: "Could not load stays", description: e instanceof Error ? e.message : "Try again." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(load);
  }, []);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const validate = (draft: Partial<Stay>) => {
    const next: Record<string, string> = {};
    if (!draft.name?.trim()) next.name = "Name is required.";
    if (!draft.slug?.trim()) next.slug = "Slug is required.";
    if (!draft.location?.trim()) next.location = "Location is required.";
    if (!draft.summary?.trim()) next.summary = "Summary is required.";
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
      await saveStay(editing);
      sileo.success({ title: "Stay saved", description: editing.status === "published" ? "Published and visible on the website." : "Saved as draft." });
      setEditing(null);
      setErrors({});
      await load();
    } catch (e) {
      sileo.error({ title: "Could not save stay", description: e instanceof Error ? e.message : "Try again." });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this stay permanently?")) return;
    try {
      await deleteStay(id);
      sileo.success({ title: "Stay deleted" });
      await load();
    } catch (e) {
      sileo.error({ title: "Could not delete stay", description: e instanceof Error ? e.message : "Try again." });
    }
  };

  const updateRoom = (index: number, patch: Partial<NonNullable<Stay["rooms"]>[number]>) => {
    if (!editing) return;
    const rooms = [...(editing.rooms ?? [])];
    rooms[index] = { ...rooms[index], ...patch } as NonNullable<Stay["rooms"]>[number];
    setEditing({ ...editing, rooms });
  };

  return (
    <AdminShell
      title="Stays"
      subtitle="Add hotels, homestays, resorts and camps with rooms and photos."
      action={<Button icon="RiAddLine" onClick={() => setEditing(blank())}>Add stay</Button>}
    >
      {editing && (
        <div className="surface-card mb-6 grid gap-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-label">{editing.id ? "Edit stay" : "New stay"}</h2>
              <p className="text-[13px] text-label-secondary">Fields marked * are required.</p>
            </div>
            <button type="button" aria-label="Close editor" onClick={() => { setEditing(null); setErrors({}); }} className="grid size-9 place-items-center rounded-md border border-separator text-label-secondary hover:bg-bg-secondary">
              <Icon name="RiCloseLine" size={18} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Name *" error={errors.name} value={editing.name ?? ""} onChange={(e) => { setEditing({ ...editing, name: e.target.value, slug: editing.slug || slugify(e.target.value) }); setErrors((p)=>({...p,name:""})); }} />
            <Input label="Slug *" error={errors.slug} value={editing.slug ?? ""} onChange={(e) => { setEditing({ ...editing, slug: slugify(e.target.value) }); setErrors((p)=>({...p,slug:""})); }} />
            <Select label="Category" value={editing.category ?? "Budget"} onChange={(e) => setEditing({ ...editing, category: e.target.value as StayCategory })} options={categories.map((c) => ({ label: c, value: c }))} />
            <Input label="Location *" error={errors.location} value={editing.location ?? ""} onChange={(e) => { setEditing({ ...editing, location: e.target.value }); setErrors((p)=>({...p,location:""})); }} />
          </div>

          <Textarea label="Summary *" error={errors.summary} rows={3} value={editing.summary ?? ""} onChange={(e) => { setEditing({ ...editing, summary: e.target.value }); setErrors((p)=>({...p,summary:""})); }} />
          <Textarea label="Description" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          <Textarea label="Amenities (one per line)" value={(editing.amenities ?? []).join("\n")} onChange={(e) => setEditing({ ...editing, amenities: parseLines(e.target.value) })} />

          <div>
            <ImageField label="Stay gallery *" value={editing.images ?? []} onChange={(urls) => { setEditing({ ...editing, images: urls }); setErrors((p)=>({...p,images:""})); }} folder="stays" multiple />
            {errors.images && <p className="mt-1 text-[12px] text-danger">{errors.images}</p>}
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-caption font-medium text-label-secondary">Rooms</p>
              <Button
                size="sm"
                variant="plain"
                icon="RiAddLine"
                onClick={() =>
                  setEditing({
                    ...editing,
                    rooms: [
                      ...(editing.rooms ?? []),
                      { id: `room-${Date.now()}`, type: "", pricePerNight: 0, capacity: 2, amenities: [], images: [], available: true },
                    ],
                  })
                }
              >
                Add room
              </Button>
            </div>
            <div className="flex flex-col gap-3">
              {(editing.rooms ?? []).length === 0 && (
                <p className="rounded-md border border-dashed border-separator p-4 text-caption text-label-tertiary">No rooms added yet.</p>
              )}
              {(editing.rooms ?? []).map((room, index) => (
                <div key={room.id} className="grid gap-3 rounded-md bg-bg-secondary p-4 sm:grid-cols-[2fr_1fr_1fr_auto]">
                  <Input label="Room type" value={room.type} onChange={(e) => updateRoom(index, { type: e.target.value })} />
                  <Input label="Price / night" type="number" min={0} value={room.pricePerNight} onChange={(e) => updateRoom(index, { pricePerNight: Number(e.target.value) })} />
                  <Input label="Capacity" type="number" min={1} value={room.capacity} onChange={(e) => updateRoom(index, { capacity: Number(e.target.value) })} />
                  <div className="flex items-end gap-2">
                    <Checkbox id={`room-available-${index}`} label="Available" checked={room.available} onChange={(value) => updateRoom(index, { available: value })} />
                    <button type="button" aria-label="Remove room" onClick={() => setEditing({ ...editing, rooms: (editing.rooms ?? []).filter((_, i) => i !== index) })} className="text-label-secondary">
                      <Icon name="RiDeleteBinLine" size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Checkbox id="stay-published" label="Published (visible on website)" checked={editing.status === "published"} onChange={(value) => setEditing({ ...editing, status: value ? "published" : "draft" })} />

          <div className="flex gap-3">
            <Button onClick={() => void save()} loading={saving}>Save stay</Button>
            <Button variant="plain" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-md border border-separator">
        <table className="w-full text-left text-caption">
          <thead className="bg-bg-secondary text-label-secondary">
            <tr><th className="p-4">Name</th><th className="p-4">Category</th><th className="p-4">Status</th><th className="p-4">Actions</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="p-6 text-center text-label-tertiary">Loading…</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={4} className="p-6 text-center text-label-tertiary">No stays yet. Add your first stay.</td></tr>
            ) : (
              items.map((stay) => (
                <tr key={stay.id} className="border-t border-separator">
                  <td className="p-4 text-headline">{stay.name}</td>
                  <td className="p-4">{stay.category}</td>
                  <td className="p-4">{stay.status}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Button variant="plain" size="sm" onClick={() => setEditing({ ...stay })}>Edit</Button>
                      <Button variant="plain" size="sm" onClick={() => void remove(stay.id)}>Delete</Button>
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

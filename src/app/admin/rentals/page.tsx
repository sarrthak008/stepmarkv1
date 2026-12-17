"use client";

import { useEffect, useState } from "react";
import { sileo } from "sileo";
import { slugify } from "@/lib/utils";
import { deleteRental, listAllRentals, saveRental } from "@/services/admin-content.service";
import type { Rental, RentalCategory } from "@/types/rental";
import { AdminShell } from "@/components/admin/admin-shell";
import { ImageField } from "@/components/admin/image-field";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";

const categories: RentalCategory[] = [
  "Self-drive car",
  "Chauffeur car",
  "Cab/airport transfer",
  "SUV",
  "Tempo Traveller",
  "Bike",
  "Scooter",
];

const blank = (): Partial<Rental> => ({
  name: "",
  slug: "",
  category: "Self-drive car",
  model: "",
  seats: 4,
  pricePerDay: 0,
  pricePerKm: 0,
  driverIncluded: false,
  location: "",
  description: "",
  images: [],
  available: true,
  status: "published",
});

export default function AdminRentalsPage() {
  const [items, setItems] = useState<Rental[]>([]);
  const [editing, setEditing] = useState<Partial<Rental> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setItems(await listAllRentals());
    } catch (e) {
      sileo.error({ title: "Could not load rentals", description: e instanceof Error ? e.message : "Try again." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(load);
  }, []);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const validate = (draft: Partial<Rental>) => {
    const next: Record<string, string> = {};
    if (!draft.name?.trim()) next.name = "Name is required.";
    if (!draft.slug?.trim()) next.slug = "Slug is required.";
    if (!draft.location?.trim()) next.location = "Location is required.";
    if ((draft.images ?? []).length === 0) next.images = "Add at least one image.";
    if (Number(draft.pricePerDay ?? 0) < 0) next.pricePerDay = "Price must be 0 or more.";
    if (Number(draft.pricePerKm ?? 0) < 0) next.pricePerKm = "Price must be 0 or more.";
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
      await saveRental({
        ...editing,
        seats: Number(editing.seats ?? 0),
        pricePerDay: Number(editing.pricePerDay ?? 0),
        pricePerKm: Number(editing.pricePerKm ?? 0),
      });
      sileo.success({ title: "Vehicle saved", description: editing.status === "published" ? "Published and visible on the website." : "Saved as draft." });
      setEditing(null);
      setErrors({});
      await load();
    } catch (e) {
      sileo.error({ title: "Could not save rental", description: e instanceof Error ? e.message : "Try again." });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this rental permanently?")) return;
    try {
      await deleteRental(id);
      sileo.success({ title: "Rental deleted" });
      await load();
    } catch (e) {
      sileo.error({ title: "Could not delete rental", description: e instanceof Error ? e.message : "Try again." });
    }
  };

  return (
    <AdminShell
      title="Cars & cabs"
      subtitle="Add self-drive cars, chauffeur cars, airport cabs and bikes."
      action={<Button icon="RiAddLine" onClick={() => setEditing(blank())}>Add vehicle</Button>}
    >
      {editing && (
        <div className="surface-card mb-6 grid gap-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-label">{editing.id ? "Edit vehicle" : "New vehicle"}</h2>
              <p className="text-[13px] text-label-secondary">Fields marked * are required.</p>
            </div>
            <button type="button" aria-label="Close editor" onClick={() => { setEditing(null); setErrors({}); }} className="grid size-9 place-items-center rounded-md border border-separator text-label-secondary hover:bg-bg-secondary">
              <Icon name="RiCloseLine" size={18} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Name *" error={errors.name} value={editing.name ?? ""} onChange={(e) => { setEditing({ ...editing, name: e.target.value, slug: editing.slug || slugify(e.target.value) }); setErrors((p)=>({...p,name:""})); }} />
            <Input label="Slug *" error={errors.slug} value={editing.slug ?? ""} onChange={(e) => { setEditing({ ...editing, slug: slugify(e.target.value) }); setErrors((p)=>({...p,slug:""})); }} />
            <Select label="Category" value={editing.category ?? "Self-drive car"} onChange={(e) => setEditing({ ...editing, category: e.target.value as RentalCategory })} options={categories.map((c) => ({ label: c, value: c }))} />
            <Input label="Model" value={editing.model ?? ""} onChange={(e) => setEditing({ ...editing, model: e.target.value })} />
            <Input label="Seats" type="number" min={1} value={editing.seats ?? 4} onChange={(e) => setEditing({ ...editing, seats: Number(e.target.value) })} />
            <Input label="Location *" error={errors.location} value={editing.location ?? ""} onChange={(e) => { setEditing({ ...editing, location: e.target.value }); setErrors((p)=>({...p,location:""})); }} />
            <Input label="Price per day (INR)" error={errors.pricePerDay} type="number" min={0} value={editing.pricePerDay ?? 0} onChange={(e) => { setEditing({ ...editing, pricePerDay: Number(e.target.value) }); setErrors((p)=>({...p,pricePerDay:""})); }} />
            <Input label="Price per km (INR)" error={errors.pricePerKm} type="number" min={0} step="0.5" value={editing.pricePerKm ?? 0} onChange={(e) => { setEditing({ ...editing, pricePerKm: Number(e.target.value) }); setErrors((p)=>({...p,pricePerKm:""})); }} />
          </div>

          <Textarea label="Description" rows={3} value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />

          <div>
            <ImageField label="Vehicle gallery *" value={editing.images ?? []} onChange={(urls) => { setEditing({ ...editing, images: urls }); setErrors((p)=>({...p,images:""})); }} folder="rentals" multiple />
            {errors.images && <p className="mt-1 text-[12px] text-danger">{errors.images}</p>}
          </div>

          <div className="flex flex-wrap gap-6">
            <Checkbox id="rental-driver" label="Driver included" checked={Boolean(editing.driverIncluded)} onChange={(value) => setEditing({ ...editing, driverIncluded: value })} />
            <Checkbox id="rental-available" label="Available for booking" checked={Boolean(editing.available)} onChange={(value) => setEditing({ ...editing, available: value })} />
            <Checkbox id="rental-published" label="Published (visible on website)" checked={editing.status === "published"} onChange={(value) => setEditing({ ...editing, status: value ? "published" : "draft" })} />
          </div>

          <div className="flex gap-3">
            <Button onClick={() => void save()} loading={saving}>Save vehicle</Button>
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
              <tr><td colSpan={4} className="p-6 text-center text-label-tertiary">No vehicles yet. Add your first car or cab.</td></tr>
            ) : (
              items.map((rental) => (
                <tr key={rental.id} className="border-t border-separator">
                  <td className="p-4 text-headline">{rental.name}</td>
                  <td className="p-4">{rental.category}</td>
                  <td className="p-4">{rental.status}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Button variant="plain" size="sm" onClick={() => setEditing({ ...rental })}>Edit</Button>
                      <Button variant="plain" size="sm" onClick={() => void remove(rental.id)}>Delete</Button>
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

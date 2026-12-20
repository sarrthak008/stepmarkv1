"use client";

import { useEffect, useState } from "react";
import { sileo } from "sileo";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input, Textarea } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import { getEnquiries, updateEnquiry, type Enquiry } from "@/services/enquiries.service";

type Status = Enquiry["status"];
const statuses: Status[] = ["new", "contacted", "converted", "closed"];

const interestLabels: Record<string, string> = {
  trip: "Trip",
  stay: "Stay",
  rental: "Car / cab",
  custom: "Custom plan",
};

const interestHref = (item: Enquiry): string | null => {
  const slug = item.interestedId?.trim() ?? "";
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  if (item.interestedIn === "trip") return `/trip/${slug}`;
  if (item.interestedIn === "stay") return `/stays/${slug}`;
  if (item.interestedIn === "rental") return `/rentals/${slug}`;
  return null;
};

const statusStyles: Record<Status, string> = {
  new: "bg-label text-bg",
  contacted: "bg-bg-tertiary text-label",
  converted: "bg-bg-secondary text-label",
  closed: "bg-bg-tertiary text-label-tertiary",
};

export default function AdminEnquiriesPage() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | Status>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [search, setSearch] = useState("");

  const load = async () => {
    try {
      const list = await getEnquiries();
      setItems(list);
      if (!selectedId && list[0]) setSelectedId(list[0].id);
    } catch (e) {
      sileo.error({ title: "Could not load enquiries", description: e instanceof Error ? e.message : "Try again." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(load);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeStatus = async (id: string, status: Status) => {
    try {
      await updateEnquiry(id, { status });
      sileo.success({ title: `Enquiry marked ${status}` });
      await load();
    } catch (e) {
      sileo.error({ title: "Could not update enquiry", description: e instanceof Error ? e.message : "Try again." });
    }
  };

  const addNote = async () => {
    const selected = items.find((item) => item.id === selectedId);
    if (!selected) return;
    if (!note.trim()) {
      setNoteError("Write a note before saving.");
      return;
    }
    try {
      await updateEnquiry(selected.id, { notes: [...selected.notes, note.trim()] });
      setNote("");
      setNoteError("");
      sileo.success({ title: "Note added" });
      await load();
    } catch (e) {
      sileo.error({ title: "Could not save note", description: e instanceof Error ? e.message : "Try again." });
    }
  };

  const visible = items
    .filter((item) => filter === "all" || item.status === filter)
    .filter((item) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return [item.fullName, item.mobile, item.email, item.reference, item.preferredLocation, item.interestedLabel]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const selected = items.find((item) => item.id === selectedId) ?? null;
  const counts = Object.fromEntries(
    statuses.map((status) => [status, items.filter((item) => item.status === status).length]),
  ) as Record<Status, number>;

  return (
    <AdminShell title="Enquiries" subtitle="Review traveller enquiries, add internal notes and update their status.">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {(["all", ...statuses] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-md px-3 py-1.5 text-[13px] font-medium capitalize transition-colors ${filter === key ? "bg-label text-bg" : "border border-separator bg-bg text-label-secondary hover:text-label"}`}
          >
            {key === "all" ? `All (${items.length})` : `${key} (${counts[key]})`}
          </button>
        ))}
        <div className="ms-auto w-full max-w-xs">
          <Input
            aria-label="Search enquiries"
            placeholder="Name, mobile, reference…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="overflow-hidden rounded-md border border-separator">
          {loading ? (
            <p className="p-6 text-center text-[14px] text-label-tertiary">Loading enquiries…</p>
          ) : visible.length === 0 ? (
            <div className="flex flex-col items-center gap-2 p-10 text-center">
              <Icon name="RiMailLine" size={28} className="text-label-tertiary" />
              <p className="text-[15px] font-semibold text-label">No enquiries here</p>
              <p className="text-[13px] text-label-secondary">New website enquiries will appear here.</p>
            </div>
          ) : (
            <ul className="divide-y divide-separator">
              {visible.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => { setSelectedId(item.id); setNote(""); setNoteError(""); }}
                    className={`flex w-full flex-col gap-1 p-4 text-left transition-colors hover:bg-bg-secondary ${selectedId === item.id ? "bg-bg-secondary" : ""}`}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="text-[14px] font-semibold text-label">{item.fullName || "Anonymous"}</span>
                      <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ${statusStyles[item.status]}`}>
                        {item.status}
                      </span>
                    </span>
                    <span className="flex flex-wrap items-center gap-2 text-[12px] text-label-secondary">
                      <span className="rounded-md bg-bg-tertiary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-label">
                        {interestLabels[item.interestedIn] ?? item.interestedIn}
                      </span>
                      {item.interestedLabel || item.preferredLocation || "General enquiry"}
                    </span>
                    <span className="flex items-center justify-between gap-3 text-[11px] text-label-tertiary">
                      <span className="tabular">{item.reference}</span>
                      <span>{new Date(item.createdAt).toLocaleDateString("en-IN")}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="surface-card p-5">
          {!selected ? (
            <p className="text-[14px] text-label-secondary">Select an enquiry to see its details.</p>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-semibold text-label">{selected.fullName}</h2>
                  <p className="mt-1 text-[12px] text-label-tertiary">
                    {selected.reference} · {new Date(selected.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>
                <span className={`rounded-md px-2 py-1 text-[11px] font-medium capitalize ${statusStyles[selected.status]}`}>
                  {selected.status}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <a href={`tel:${selected.mobile}`} className="inline-flex h-8 items-center gap-2 rounded-md border border-separator bg-bg px-3 text-[13px] text-label hover:bg-bg-secondary">
                  <Icon name="RiPhoneLine" size={15} /> {selected.mobile}
                </a>
                <a href={`mailto:${selected.email}`} className="inline-flex h-8 items-center gap-2 rounded-md border border-separator bg-bg px-3 text-[13px] text-label hover:bg-bg-secondary">
                  <Icon name="RiMailLine" size={15} /> Email
                </a>
              </div>

              <dl className="mt-5 grid gap-x-4 gap-y-3 text-[13px] sm:grid-cols-2">
                <Detail label="Enquiry source" value={interestLabels[selected.interestedIn] ?? selected.interestedIn} />
                <Detail label="Enquiring about" value={selected.interestedLabel || selected.interestedId || selected.preferredLocation || "General enquiry"} />
                <Detail label="Specific ID" value={selected.interestedId || null} />
                <Detail label="Aadhaar" value={selected.aadhaarNumber || null} />
                <Detail label="Travellers" value={`${selected.adults} adults, ${selected.children} children`} />
                <Detail label="Location" value={selected.preferredLocation} />
                <Detail label="Dates" value={[selected.checkIn, selected.checkOut].filter(Boolean).join(" → ")} />
                <Detail label="Rooms" value={String(selected.rooms ?? 0)} />
                <Detail label="Budget / person" value={selected.budgetPerPerson ? formatCurrency(selected.budgetPerPerson) : "—"} />
                <Detail label="Food" value={selected.foodPreference} />
                <Detail label="Transport" value={selected.transportRequired ? "Required" : "Not required"} />
                <Detail label="Activities" value={selected.activities} />
                <Detail label="Special requirements" value={selected.specialRequirements} className="sm:col-span-2" />
              </dl>

              {interestHref(selected) && (
                <a
                  href={interestHref(selected)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex h-8 items-center gap-2 rounded-md border border-separator bg-bg px-3 text-[13px] text-label hover:bg-bg-secondary"
                >
                  <Icon name="RiArrowRightLine" size={14} />
                  Open {selected.interestedLabel || "this item"} page
                </a>
              )}

              <div className="mt-5 border-t border-separator pt-4">
                <p className="text-[13px] font-medium text-label">Update status</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {statuses.map((status) => (
                    <Button
                      key={status}
                      size="sm"
                      variant={selected.status === status ? "primary" : "plain"}
                      onClick={() => void changeStatus(selected.id, status)}
                      loading={false}
                    >
                      <span className="capitalize">{status}</span>
                    </Button>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-separator pt-4">
                <Textarea
                  label="Internal note"
                  rows={2}
                  value={note}
                  error={noteError}
                  onChange={(e) => { setNote(e.target.value); setNoteError(""); }}
                  placeholder="Call back tomorrow, sent quote…"
                />
                <div className="mt-2 flex justify-end">
                  <Button size="sm" onClick={() => void addNote()}>Add note</Button>
                </div>
                {selected.notes.length > 0 && (
                  <ul className="mt-4 flex flex-col gap-2">
                    {selected.notes.map((entry, index) => (
                      <li key={`${index}-${entry}`} className="rounded-md bg-bg-secondary px-3 py-2 text-[13px] text-label-secondary">
                        {entry}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </AdminShell>
  );
}

const Detail = ({ label, value, className = "" }: { label: string; value?: string | null; className?: string }) => (
  <div className={className}>
    <dt className="text-[11px] uppercase tracking-wide text-label-tertiary">{label}</dt>
    <dd className="mt-0.5 text-label">{value || "—"}</dd>
  </div>
);

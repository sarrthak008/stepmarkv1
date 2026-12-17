"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getNavTripTypes } from "@/config/trip-types.config";
import { homeCopy } from "@/constants/home";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export const HeroSearch = () => {
  const router = useRouter();
  const [destination, setDestination] = useState("");
  const [type, setType] = useState("");
  const [date, setDate] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (destination) params.set("search", destination);
    if (type) params.set("type", type);
    if (date) params.set("dateFrom", date);
    router.push(`/trips${params.size ? `?${params.toString()}` : ""}`);
  };

  return (
    <form
      onSubmit={submit}
      aria-label={homeCopy.searchTitle}
      className="material-blur flex flex-col gap-2 rounded-lg p-2 text-label shadow-3 sm:flex-row sm:items-center"
    >
      <label className="flex min-h-12 flex-1 items-center gap-2 rounded-sm px-3">
        <Icon name="RiMapPin2Line" size={20} className="text-label-tertiary" />
        <span className="sr-only">Destination</span>
        <input
          value={destination}
          onChange={(event) => setDestination(event.target.value)}
          placeholder="Where to?"
          className="h-12 w-full min-w-0 bg-transparent text-callout outline-none placeholder:text-label-tertiary"
        />
      </label>
      <label className="flex min-h-12 flex-1 items-center gap-2 rounded-sm px-3">
        <Icon name="RiCompass3Line" size={20} className="text-label-tertiary" />
        <span className="sr-only">Trip type</span>
        <select
          value={type}
          onChange={(event) => setType(event.target.value)}
          className="h-12 w-full min-w-0 bg-transparent text-callout outline-none"
        >
          <option value="">Any trip type</option>
          {getNavTripTypes().map((item) => (
            <option key={item.id} value={item.slug}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex min-h-12 flex-1 items-center gap-2 rounded-sm px-3">
        <Icon name="RiCalendarLine" size={20} className="text-label-tertiary" />
        <span className="sr-only">Date</span>
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="h-12 w-full min-w-0 bg-transparent text-callout outline-none"
        />
      </label>
      <Button type="submit" size="md" icon="RiSearchLine" className="w-full sm:w-auto">
        Search
      </Button>
    </form>
  );
};

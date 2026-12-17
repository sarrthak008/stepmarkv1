"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getNavTripTypes } from "@/config/trip-types.config";
import { useIsMounted } from "@/hooks/useIsMounted";
import { useUiStore } from "@/store/ui.store";
import { createPortal } from "react-dom";
import { Sheet } from "@/components/ui/sheet";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";

type SearchResult = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  kind: "trip" | "type" | "stay" | "rental";
};

const typeResults = getNavTripTypes().map((type) => ({
  id: `type-${type.id}`,
  title: type.label,
  subtitle: "Trip type",
  href: `/trips/${type.slug}`,
  kind: "type" as const,
  subTypes: type.subTypes.map((item) => item.label).join(" "),
}));

export const SearchPalette = () => {
  const { searchOpen, setSearchOpen } = useUiStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchError, setSearchError] = useState("");
  const [loading, setLoading] = useState(false);
  const mounted = useIsMounted();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(!useUiStore.getState().searchOpen);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setSearchError("");
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const body = (await response.json()) as { results: SearchResult[]; error?: string };
        setResults(body.results);
        setSearchError(body.error ?? "");
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, searchOpen]);

  if (!mounted) return null;

  const localMatches = query
    ? typeResults
        .filter((type) => `${type.title} ${type.subTypes}`.toLowerCase().includes(query.toLowerCase()))
        .map(({ subTypes: _subTypes, ...rest }) => rest)
    : typeResults.slice(0, 6).map(({ subTypes: _subTypes, ...rest }) => rest);

  const combined = [...localMatches, ...results].filter(
    (item, index, list) => list.findIndex((other) => other.href === item.href) === index,
  );

  const content = (
    <Sheet open={searchOpen} onClose={() => setSearchOpen(false)} title="Search" side="full">
      <div className="mx-auto w-full max-w-2xl pt-4">
        <div className="flex items-center gap-3 rounded-md bg-bg-tertiary px-4">
          <Icon name="RiSearchLine" className="text-label-tertiary" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Trips, treks, stays, cabs…"
            aria-label="Search"
            className="h-14 flex-1 bg-transparent text-headline outline-none placeholder:text-label-tertiary"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="text-caption text-label-secondary"
          >
            Esc
          </button>
        </div>

        <div className="mt-6">
          <p className="mb-3 text-caption font-semibold text-label-tertiary">
            {query ? "Results" : "Popular searches"}
          </p>
          {searchError && (
            <p className="mb-4 rounded-md border border-separator bg-bg-secondary px-3 py-2 text-[12px] leading-5 text-label-secondary">
              {searchError} Trip types below still work.
            </p>
          )}
          {loading && (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          )}
          {!loading && combined.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <Icon name="RiCompass3Line" size={32} className="text-label-tertiary" />
              <p className="text-callout text-label-secondary">No matches yet. Try a destination or trip type.</p>
            </div>
          )}
          <ul className="flex flex-col">
            {!loading &&
              combined.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-4 rounded-md px-3 py-3 hover:bg-bg-secondary"
                  >
                    <Icon
                      name={
                        item.kind === "trip"
                          ? "RiLandscapeLine"
                          : item.kind === "stay"
                            ? "RiHotelBedLine"
                            : item.kind === "rental"
                              ? "RiCarLine"
                              : "RiCompass3Line"
                      }
                      className="text-label"
                    />
                    <span className="flex-1">
                      <span className="block text-headline">{item.title}</span>
                      <span className="block text-caption text-label-secondary">{item.subtitle}</span>
                    </span>
                    <Icon name="RiArrowRightLine" className="text-label-tertiary" />
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </Sheet>
  );

  return typeof document === "undefined" ? null : createPortal(content, document.body);
};

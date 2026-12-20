"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { defaultAppSettings, type AppSettings } from "@/config/settings.config";
import { getNavTripTypes } from "@/config/trip-types.config";
import { getAppSettingsClient } from "@/services/settings-client.service";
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
  const router = useRouter();
  const { searchOpen, setSearchOpen } = useUiStore();
  const [searchConfig, setSearchConfig] = useState<AppSettings["search"]>(defaultAppSettings.search);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchError, setSearchError] = useState("");
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);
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
    let active = true;
    void getAppSettingsClient()
      .then((settings) => { if (active) setSearchConfig(settings.search); })
      .catch(() => { /* Defaults stay in place. */ });
    return () => { active = false; };
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, searchConfig.debounceMs);
    return () => window.clearTimeout(timer);
  }, [query, searchConfig.debounceMs, searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;

    if (!debouncedQuery) {
      requestId.current += 1;
      const frame = requestAnimationFrame(() => {
        setResults([]);
        setSearchError("");
        setLoading(false);
      });
      return () => cancelAnimationFrame(frame);
    }

    const controller = new AbortController();
    const currentRequest = ++requestId.current;

    const run = async () => {
      setLoading(true);
      setSearchError("");
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(debouncedQuery)}&max=${searchConfig.maxResults}`,
          { signal: controller.signal },
        );
        const body = (await response.json()) as { results?: SearchResult[]; error?: string };
        if (controller.signal.aborted || currentRequest !== requestId.current) return;
        if (!response.ok) {
          setResults([]);
          setSearchError(body.error ?? "Search is temporarily unavailable.");
          return;
        }
        setResults(Array.isArray(body.results) ? body.results : []);
        setSearchError(body.error ?? "");
      } catch {
        if (!controller.signal.aborted && currentRequest === requestId.current) {
          setResults([]);
          setSearchError("Search is temporarily unavailable.");
        }
      } finally {
        if (!controller.signal.aborted && currentRequest === requestId.current) {
          setLoading(false);
        }
      }
    };

    void run();
    return () => {
      controller.abort();
    };
  }, [debouncedQuery, searchConfig.maxResults, searchOpen]);

  if (!mounted) return null;

  const cleanQuery = query.trim().toLowerCase();
  const localMatches = !searchConfig.showTripTypes
    ? []
    : cleanQuery
      ? typeResults
          .filter((type) => `${type.title} ${type.subTypes}`.toLowerCase().includes(cleanQuery))
          .map(({ subTypes: _subTypes, ...rest }) => rest)
      : typeResults.slice(0, Math.max(1, searchConfig.maxResults)).map(({ subTypes: _subTypes, ...rest }) => rest);

  const combined = [...localMatches, ...results].filter(
    (item, index, list) => list.findIndex((other) => other.href === item.href) === index,
  );
  const hasQuery = cleanQuery.length > 0;

  const closeSearch = () => {
    setSearchOpen(false);
  };

  const content = (
    <Sheet open={searchOpen} onClose={closeSearch} title="Search" side="full">
      <div className="mx-auto w-full max-w-2xl pt-4">
        <div className="flex items-center gap-3 rounded-md bg-bg-tertiary px-4">
          <Icon name="RiSearchLine" className="text-label-tertiary" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeSearch();
              }
              if (event.key === "Enter" && combined[0]) {
                event.preventDefault();
                router.push(combined[0].href);
                if (searchConfig.closeOnSelect) closeSearch();
              }
            }}
            placeholder="Trips, treks, stays, cabs…"
            aria-label="Search"
            className="h-14 flex-1 bg-transparent text-headline outline-none placeholder:text-label-tertiary"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setResults([]);
                setSearchError("");
              }}
              aria-label="Clear search"
              className="grid size-8 place-items-center rounded-md text-label-secondary hover:bg-bg-secondary"
            >
              <Icon name="RiCloseLine" size={18} />
            </button>
          ) : null}
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="text-caption text-label-secondary"
          >
            Esc
          </button>
        </div>
        <p className="mt-2 text-[11px] text-label-tertiary">
          {hasQuery
            ? loading
              ? "Searching…"
              : `Updates after you stop typing (${searchConfig.debounceMs} ms)`
            : "Enter opens the first result · Esc closes search"}
        </p>

        <div className="mt-6">
          <p className="mb-3 text-caption font-semibold text-label-tertiary">
            {hasQuery ? "Results" : "Popular searches"}
          </p>
          {searchError && (
            <p className="mb-4 rounded-md border border-separator bg-bg-secondary px-3 py-2 text-[12px] leading-5 text-label-secondary">
              {searchError} Trip types below still work.
            </p>
          )}
          {loading && (
            <div className="flex flex-col gap-3" aria-live="polite">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          )}
          {!loading && combined.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <Icon name="RiCompass3Line" size={32} className="text-label-tertiary" />
              <p className="text-callout text-label-secondary">
                {hasQuery ? "No matches yet. Try a destination, trip name, stay or cab." : "Start typing to search."}
              </p>
            </div>
          )}
          <ul className="flex flex-col">
            {!loading &&
              combined.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => {
                      if (searchConfig.closeOnSelect) closeSearch();
                    }}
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

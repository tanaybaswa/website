"use client";

/** Main Imports */
import React, { useMemo, useRef, useState } from "react";

/** Components */
import CoffeeMap from "@/components/CoffeeMap";

/** Utils */
import { formatVisit, groupByCity, type PinnedSpot } from "@/lib/coffee";

/** Fonts */
import { GeistPixelLine } from "geist/font/pixel";

/** The map and the list of spots under it, kept in sync by one selection. */
export default function CoffeeLog({ spots }: { spots: PinnedSpot[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const mapWrapperRef = useRef<HTMLDivElement>(null);
  const cities = useMemo(() => groupByCity(spots), [spots]);

  const selectFromList = (id: string) => {
    setSelectedId((current) => (current === id ? null : id));

    // Bring the map back into view if the list has been scrolled past it.
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mapWrapperRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
    });
  };

  return (
    <div className="space-y-14">
      <div ref={mapWrapperRef} className="scroll-mt-8">
        <CoffeeMap spots={spots} selectedId={selectedId} onSelect={setSelectedId} />
      </div>

      {cities.length === 0 ? (
        <p className="text-base text-[#212121]/60 font-light leading-relaxed tracking-wide">
          No spots pinned yet.
        </p>
      ) : (
        <div className="space-y-12">
          {cities.map(({ city, country, spots: citySpots }) => (
            <section key={`${city}|${country}`} className="space-y-2">
              <h2 className="text-xs uppercase tracking-[0.2em] text-[#212121]/40 font-light border-b border-[#212121]/10 pb-3">
                {city}
              </h2>

              <ul>
                {citySpots.map((spot) => {
                  const active = spot.id === selectedId;
                  const visit = formatVisit(spot);
                  const details = [spot.neighborhood, spot.order].filter(Boolean).join(" · ");
                  return (
                    <li key={spot.id}>
                      <button
                        type="button"
                        onClick={() => selectFromList(spot.id)}
                        aria-pressed={active}
                        className="group flex w-full gap-4 py-4 text-left"
                      >
                        <span
                          aria-hidden
                          className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full border border-[#212121] transition-colors ${
                            active ? "bg-[#212121]" : "bg-transparent group-hover:bg-[#212121]/30"
                          }`}
                        />
                        <span className="min-w-0 flex-1 space-y-1">
                          <span className="flex items-baseline justify-between gap-4">
                            <span
                              className={`text-lg font-medium tracking-tight leading-snug text-[#212121] transition-opacity group-hover:opacity-70 ${GeistPixelLine.className}`}
                            >
                              {spot.name}
                            </span>
                            {visit && (
                              <span className="shrink-0 text-sm font-light text-[#212121]/50">
                                {visit}
                              </span>
                            )}
                          </span>
                          {details && (
                            <span className="block text-sm font-light text-[#212121]/60">
                              {details}
                            </span>
                          )}
                          {spot.note && (
                            <span className="block pt-1 text-base font-light leading-relaxed tracking-wide text-[#212121]">
                              {spot.note}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

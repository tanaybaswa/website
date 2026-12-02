import type { CoffeeSpot } from "@/data/coffee";

export type PinnedSpot = CoffeeSpot & { id: string };

export type CityGroup = { city: string; country: string; spots: PinnedSpot[] };

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Dated spots first, newest first; then undated ones by name. */
function compareSpots(a: CoffeeSpot, b: CoffeeSpot): number {
  if (a.year && b.year) return b.year - a.year || (b.month ?? 0) - (a.month ?? 0);
  if (a.year || b.year) return a.year ? -1 : 1;
  return (
    a.name.localeCompare(b.name) ||
    (a.neighborhood ?? "").localeCompare(b.neighborhood ?? "")
  );
}

/** Gives each spot a stable id and sorts them. */
export function pinSpots(spots: CoffeeSpot[]): PinnedSpot[] {
  const seen = new Map<string, number>();

  return spots
    .map((spot) => {
      const base = slugify([spot.name, spot.neighborhood, spot.city].filter(Boolean).join("-")) || "spot";
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return { ...spot, id: count === 0 ? base : `${base}-${count + 1}` };
    })
    .sort(compareSpots);
}

/** Groups sorted spots by city, keeping their order; cities with the most spots come first. */
export function groupByCity(spots: PinnedSpot[]): CityGroup[] {
  const groups = new Map<string, CityGroup>();
  for (const spot of spots) {
    const key = `${spot.city}|${spot.country}`;
    const group = groups.get(key) ?? { city: spot.city, country: spot.country, spots: [] };
    group.spots.push(spot);
    groups.set(key, group);
  }
  return [...groups.values()].sort(
    (a, b) => b.spots.length - a.spots.length || a.city.localeCompare(b.city),
  );
}

/** e.g. "March 2025", "2025", or undefined when there's no date */
export function formatVisit(spot: Pick<CoffeeSpot, "year" | "month">): string | undefined {
  if (!spot.year) return undefined;
  const month = spot.month ? MONTHS[spot.month - 1] : undefined;
  return month ? `${month} ${spot.year}` : `${spot.year}`;
}

/** e.g. "North Beach, San Francisco" */
export function formatPlace(spot: Pick<CoffeeSpot, "neighborhood" | "city">): string {
  return [spot.neighborhood, spot.city].filter(Boolean).join(", ");
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

/** e.g. "12 spots · 7 cities · 4 countries" */
export function summarize(spots: CoffeeSpot[]): string {
  const cities = new Set(spots.map((s) => `${s.city}|${s.country}`)).size;
  const countries = new Set(spots.map((s) => s.country)).size;
  return [
    plural(spots.length, "spot"),
    cities === 1 ? "1 city" : `${cities} cities`,
    countries === 1 ? "1 country" : `${countries} countries`,
  ].join(" · ");
}

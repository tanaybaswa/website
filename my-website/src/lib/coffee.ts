import type { CoffeeSpot } from "@/data/coffee";

export type PinnedSpot = CoffeeSpot & { id: string };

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

/** Gives each spot a stable id and sorts newest first. */
export function pinSpots(spots: CoffeeSpot[]): PinnedSpot[] {
  const seen = new Map<string, number>();

  return spots
    .map((spot) => {
      const base = slugify(`${spot.name}-${spot.city}`) || "spot";
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return { ...spot, id: count === 0 ? base : `${base}-${count + 1}` };
    })
    .sort((a, b) => b.year - a.year || (b.month ?? 0) - (a.month ?? 0));
}

/** Groups already sorted spots by year, keeping their order. */
export function groupByYear(spots: PinnedSpot[]): { year: number; spots: PinnedSpot[] }[] {
  const groups: { year: number; spots: PinnedSpot[] }[] = [];
  for (const spot of spots) {
    const last = groups[groups.length - 1];
    if (last && last.year === spot.year) {
      last.spots.push(spot);
    } else {
      groups.push({ year: spot.year, spots: [spot] });
    }
  }
  return groups;
}

export function monthName(month?: number): string | undefined {
  return month ? MONTHS[month - 1] : undefined;
}

export function formatVisit(spot: Pick<CoffeeSpot, "year" | "month">): string {
  const month = monthName(spot.month);
  return month ? `${month} ${spot.year}` : `${spot.year}`;
}

export function formatPlace(spot: Pick<CoffeeSpot, "city" | "country">): string {
  return `${spot.city}, ${spot.country}`;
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

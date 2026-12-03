export type CoffeeSpot = {
  /** Name of the coffee shop */
  name: string;
  /** e.g. "North Beach"; also tells apart two branches in one city */
  neighborhood?: string;
  city: string;
  country: string;
  /**
   * Coordinates of the cafe. In Google Maps, right click the pin and the
   * first item in the menu is "lat, lng"; click it to copy both.
   */
  lat: number;
  lng: number;
  /** When I started going here, if I remember */
  year?: number;
  month?: number;
  /** What I usually order, e.g. "Espresso" or "Cortado" */
  order?: string;
  /** A line to remember it by: the regulars, the baristas, what I went there for */
  note?: string;
  /** The shop's website or a maps link */
  url?: string;
};

/**
 * The coffee shops I've been lucky to call home: the ones I keep going back
 * to, to work, meet people, relax, or just drink coffee. Not a best-of list.
 * Order doesn't matter; the page groups spots by city, with dated ones first,
 * newest first.
 */
export const coffeeSpots: CoffeeSpot[] = [
  // San Francisco
  { name: "Blue Bottle Coffee", neighborhood: "North Beach", city: "San Francisco", country: "United States", lat: 37.797378, lng: -122.403854 },
  { name: "Blue Bottle Coffee", neighborhood: "Downtown", city: "San Francisco", country: "United States", lat: 37.789741, lng: -122.403702 },
  { name: "Caffè Greco", neighborhood: "North Beach", city: "San Francisco", country: "United States", lat: 37.798963, lng: -122.408495 },
  { name: "Caffe Trieste", neighborhood: "North Beach", city: "San Francisco", country: "United States", lat: 37.798673, lng: -122.407296 },
  { name: "Réveille Coffee Co.", neighborhood: "North Beach", city: "San Francisco", country: "United States", lat: 37.797246, lng: -122.405534 },
  { name: "Telescope Coffee", neighborhood: "SoMa", city: "San Francisco", country: "United States", lat: 37.778088, lng: -122.404816 },
  { name: "Sightglass Coffee", neighborhood: "SoMa", city: "San Francisco", country: "United States", lat: 37.777034, lng: -122.40844 },
  { name: "Starbucks", neighborhood: "Financial District", city: "San Francisco", country: "United States", lat: 37.79463, lng: -122.402901, note: "Next to the Transamerica Pyramid." },
  { name: "The Coffee Movement", neighborhood: "Nob Hill", city: "San Francisco", country: "United States", lat: 37.794754, lng: -122.410302 },
  { name: "Side Characters Coffee", neighborhood: "Russian Hill", city: "San Francisco", country: "United States", lat: 37.797172, lng: -122.42179 },

  // Boston area
  { name: "Intelligentsia Coffee", city: "Watertown", country: "United States", lat: 42.374568, lng: -71.151005 },
  { name: "Starbucks", neighborhood: "Arsenal Yards", city: "Watertown", country: "United States", lat: 42.361991, lng: -71.158549 },
  { name: "Diesel Cafe", neighborhood: "Davis Square", city: "Somerville", country: "United States", lat: 42.395713, lng: -71.121962 },
  { name: "Flour Bakery + Cafe", neighborhood: "Harvard Square", city: "Cambridge", country: "United States", lat: 42.373119, lng: -71.122669 },
];

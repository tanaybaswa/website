export type CoffeeSpot = {
  /** Name of the cafe or roaster */
  name: string;
  city: string;
  country: string;
  /**
   * Coordinates of the cafe. In Google Maps, right click the pin and the
   * first item in the menu is "lat, lng"; click it to copy both.
   */
  lat: number;
  lng: number;
  /** When I first had coffee here */
  year: number;
  month?: number;
  /** What I ordered, e.g. "Espresso" or "Cortado" */
  order?: string;
  /** A line to remember it by */
  note?: string;
  /** The cafe's website or a maps link */
  url?: string;
};

/**
 * Every place I've had good coffee and enjoyed it. Order doesn't matter;
 * the page sorts by date, newest first.
 */
export const coffeeSpots: CoffeeSpot[] = [];

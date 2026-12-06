import { General } from '@srating-io/types';

type Point = Pick<General.Location, 'lat' | 'long'>;
type Address = Pick<General.Location, 'line_one' | 'line_two' | 'city' | 'state' | 'postal_code' | 'country_code'>;

const EARTH_RADIUS_MILES = 3958.8;

const toRadians = (degrees: number) => degrees * (Math.PI / 180);

/**
 * Formatting and geometry over a venue row. Static and store-free so a server component can use it too.
 */
class Location {
  /**
   * Great-circle distance in miles. Null when either point is missing, so an unknown venue never reads as 0 miles.
   */
  public static getDistanceMiles(a: Point | null | undefined, b: Point | null | undefined): number | null {
    if (!a || !b || a.lat === null || a.long === null || b.lat === null || b.long === null) {
      return null;
    }

    const dLat = toRadians(b.lat - a.lat);
    const dLong = toRadians(b.long - a.long);
    const h = (Math.sin(dLat / 2) ** 2) + (Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * (Math.sin(dLong / 2) ** 2));

    return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(h));
  }

  /**
   * West Lafayette, IN -- the country is only added outside the US.
   */
  public static getCityState(location: Pick<Address, 'city' | 'state' | 'country_code'> | null | undefined): string {
    if (!location) {
      return '';
    }

    const parts = [location.city, location.state].filter(Boolean);

    if (location.country_code && location.country_code.toUpperCase() !== 'US') {
      parts.push(location.country_code.toUpperCase());
    }

    return parts.join(', ');
  }

  /**
   * The street lines, then city, state and postal code, skipping whatever is missing.
   */
  public static getAddressLines(location: Address | null | undefined): string[] {
    if (!location) {
      return [];
    }

    const lines = [location.line_one, location.line_two].filter(Boolean) as string[];
    const cityState = [Location.getCityState(location), location.postal_code].filter(Boolean).join(' ');

    if (cityState) {
      lines.push(cityState);
    }

    return lines;
  }

  public static getMapUrl(location: Point): string {
    return `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.long}`;
  }

  /**
   * An iframe src pinning one venue. The Maps Embed API (free, needs a key) when one is configured,
   * otherwise the keyless output=embed form, which works but is not a documented api.
   */
  public static getPlaceEmbedUrl(location: Point): string {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;
    const point = `${location.lat},${location.long}`;

    if (key) {
      return `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&q=${point}&zoom=15`;
    }

    return `https://maps.google.com/maps?q=${point}&z=15&output=embed`;
  }
}

export default Location;

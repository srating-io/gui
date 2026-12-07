import { General } from '@srating-io/types';

type Point = Pick<General.Location, 'lat' | 'long'>;
type Address = Pick<General.Location, 'line_one' | 'line_two' | 'city' | 'state' | 'postal_code' | 'country_code'>;
type Place = Point & Pick<General.Location, 'state' | 'country_code'>;

const EARTH_RADIUS_MILES = 3958.8;

const toRadians = (degrees: number) => degrees * (Math.PI / 180);

// building an Intl.DateTimeFormat is far costlier than using one, and travel asks per leg
const formatters = new Map<string, Intl.DateTimeFormat>();

const getFormatter = (timeZone: string, timeZoneName: 'short' | 'shortOffset'): Intl.DateTimeFormat => {
  const key = `${timeZone}|${timeZoneName}`;
  let formatter = formatters.get(key);

  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName });
    formatters.set(key, formatter);
  }

  return formatter;
};

const EASTERN = 'America/New_York';
const CENTRAL = 'America/Chicago';
const MOUNTAIN = 'America/Denver';
const PACIFIC = 'America/Los_Angeles';

const US_STATE_X_TIME_ZONE: Record<string, string> = {
  CT: EASTERN,
  DE: EASTERN,
  DC: EASTERN,
  FL: EASTERN,
  GA: EASTERN,
  IN: EASTERN,
  KY: EASTERN,
  ME: EASTERN,
  MD: EASTERN,
  MA: EASTERN,
  MI: EASTERN,
  NH: EASTERN,
  NJ: EASTERN,
  NY: EASTERN,
  NC: EASTERN,
  OH: EASTERN,
  PA: EASTERN,
  RI: EASTERN,
  SC: EASTERN,
  TN: CENTRAL,
  VT: EASTERN,
  VA: EASTERN,
  WV: EASTERN,
  AL: CENTRAL,
  AR: CENTRAL,
  IL: CENTRAL,
  IA: CENTRAL,
  KS: CENTRAL,
  LA: CENTRAL,
  MN: CENTRAL,
  MS: CENTRAL,
  MO: CENTRAL,
  NE: CENTRAL,
  ND: CENTRAL,
  OK: CENTRAL,
  SD: CENTRAL,
  TX: CENTRAL,
  WI: CENTRAL,
  CO: MOUNTAIN,
  ID: MOUNTAIN,
  MT: MOUNTAIN,
  NM: MOUNTAIN,
  UT: MOUNTAIN,
  WY: MOUNTAIN,
  AZ: 'America/Phoenix',
  CA: PACIFIC,
  NV: PACIFIC,
  OR: PACIFIC,
  WA: PACIFIC,
  AK: 'America/Anchorage',
  HI: 'Pacific/Honolulu',
  PR: 'America/Puerto_Rico',
  VI: 'America/St_Thomas',
  GU: 'Pacific/Guam',
};

// ESPN still sends PQ for Quebec
const CA_PROVINCE_X_TIME_ZONE: Record<string, string> = {
  BC: 'America/Vancouver',
  AB: 'America/Edmonton',
  SK: 'America/Regina',
  MB: 'America/Winnipeg',
  ON: 'America/Toronto',
  QC: 'America/Toronto',
  PQ: 'America/Toronto',
  NB: 'America/Halifax',
  NS: 'America/Halifax',
  PE: 'America/Halifax',
  NL: 'America/St_Johns',
};

const COUNTRY_X_TIME_ZONE: Record<string, string> = {
  BS: 'America/Nassau',
  MX: 'America/Mexico_City',
  PR: 'America/Puerto_Rico',
  VI: 'America/St_Thomas',
  JM: 'America/Jamaica',
  DO: 'America/Santo_Domingo',
  IE: 'Europe/Dublin',
  GB: 'Europe/London',
  DE: 'Europe/Berlin',
  FR: 'Europe/Paris',
  IT: 'Europe/Rome',
  ES: 'Europe/Madrid',
  JP: 'Asia/Tokyo',
  CN: 'Asia/Shanghai',
};

/**
 * The states a time zone line runs through, with the line cut down to a lat/long test. Close
 * enough for every campus and arena, not for every county.
 */
const getSplitStateTimeZone = (state: string, lat: number, long: number): string | null => {
  switch (state) {
    case 'IN':
      return (long <= -86.6 && (lat >= 41 || lat <= 38.4)) ? CENTRAL : null;
    case 'KY':
      return long <= -86.0 ? CENTRAL : null;
    case 'TN':
      return long >= -85.4 ? EASTERN : null;
    case 'FL':
      return long <= -85.0 ? CENTRAL : null;
    case 'MI':
      return (lat >= 45 && long <= -87.4) ? CENTRAL : null;
    case 'TX':
      return long <= -104.9 ? MOUNTAIN : null;
    case 'KS':
    case 'NE':
      return long <= -101.5 ? MOUNTAIN : null;
    case 'SD':
      return long <= -100.6 ? MOUNTAIN : null;
    case 'ND':
      return (lat <= 47.5 && long <= -101.0) ? MOUNTAIN : null;
    case 'ID':
      return lat >= 45.5 ? PACIFIC : null;
    case 'OR':
      return (long >= -117.6 && lat <= 44.5) ? MOUNTAIN : null;
    default:
      return null;
  }
};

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
   * Where a venue is, for a sentence: its city and state, else its own name, else the fallback.
   */
  public static getPlaceName(location: (Pick<Address, 'city' | 'state' | 'country_code'> & { name?: string | null }) | null | undefined, fallback = 'unknown venue'): string {
    return this.getCityState(location) || location?.name || fallback;
  }

  /** 1,234 mi */
  public static formatMiles(miles: number): string {
    return `${Math.round(miles).toLocaleString()} mi`;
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

  /**
   * IANA zone for a venue. The table has no zone column, so it comes from the state, or the country
   * outside the US and Canada. Null when neither is known.
   */
  public static getTimeZone(location: Place | null | undefined): string | null {
    if (!location) {
      return null;
    }

    const country = (location.country_code || 'US').toUpperCase();
    const state = (location.state || '').toUpperCase();

    if (country === 'US') {
      return getSplitStateTimeZone(state, location.lat, location.long) || US_STATE_X_TIME_ZONE[state] || null;
    }

    if (country === 'CA') {
      return CA_PROVINCE_X_TIME_ZONE[state] || null;
    }

    if (country === 'MX' && state === 'QR') {
      return 'America/Cancun';
    }

    return COUNTRY_X_TIME_ZONE[country] || null;
  }

  /**
   * Minutes from UTC on a given date, so daylight saving and Arizona come out right.
   */
  public static getUtcOffsetMinutes(timeZone: string, date: Date): number | null {
    try {
      const part = getFormatter(timeZone, 'shortOffset')
        .formatToParts(date)
        .find((p) => p.type === 'timeZoneName');

      const match = part?.value.match(/^GMT(?:([+-])(\d{1,2})(?::(\d{2}))?)?$/);

      if (!match) {
        return null;
      }

      if (!match[1]) {
        return 0;
      }

      const minutes = (Number(match[2]) * 60) + Number(match[3] || 0);

      return match[1] === '-' ? -minutes : minutes;
    } catch {
      return null;
    }
  }

  /**
   * Hours the clock moves going from one place to another on a date: +1 heading east a zone, -3
   * coast to coast westward. Null when either place's time zone is unknown.
   */
  public static getOffsetChangeHours(from: Place | null | undefined, to: Place | null | undefined, date: Date): number | null {
    const fromZone = this.getTimeZone(from);
    const toZone = this.getTimeZone(to);

    if (!fromZone || !toZone) {
      return null;
    }

    if (fromZone === toZone) {
      return 0;
    }

    const fromOffset = this.getUtcOffsetMinutes(fromZone, date);
    const toOffset = this.getUtcOffsetMinutes(toZone, date);

    if (fromOffset === null || toOffset === null) {
      return null;
    }

    return (toOffset - fromOffset) / 60;
  }

  /**
   * EST, CDT... falling back to GMT-4 style outside the US.
   */
  public static getTimeZoneAbbreviation(timeZone: string, date: Date): string {
    try {
      return getFormatter(timeZone, 'short')
        .formatToParts(date)
        .find((p) => p.type === 'timeZoneName')?.value || timeZone;
    } catch {
      return timeZone;
    }
  }

  public static getMapUrl(location: Point): string {
    return `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.long}`;
  }

  /**
   * An iframe src pinning one venue. The Maps Embed API (free, needs a key) when one is configured,
   * otherwise the keyless output=embed form, which works but is not a documented api.
   */
  public static getPlaceEmbedUrl(location: Point): string {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;
    const point = `${location.lat},${location.long}`;

    if (key) {
      return `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&q=${point}&zoom=15`;
    }

    return `https://maps.google.com/maps?q=${point}&z=15&output=embed`;
  }

  /**
   * An iframe src drawing the trip between two venues, or null when there is no way to draw it.
   * With a key it is a flight line, which works anywhere. Keyless only offers driving directions,
   * which fail across water, so those trips get null.
   */
  public static getRouteEmbedUrl(from: Place, to: Place): string | null {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;
    const origin = `${from.lat},${from.long}`;
    const destination = `${to.lat},${to.long}`;

    if (key) {
      return `https://www.google.com/maps/embed/v1/directions?key=${encodeURIComponent(key)}&origin=${origin}&destination=${destination}&mode=flying`;
    }

    const drivable = (place: Place) => {
      const country = (place.country_code || 'US').toUpperCase();
      const state = (place.state || '').toUpperCase();
      return ['US', 'CA', 'MX'].includes(country) && !['HI', 'AK', 'PR', 'VI', 'GU'].includes(state);
    };

    if (!drivable(from) || !drivable(to)) {
      return null;
    }

    return `https://maps.google.com/maps?saddr=${origin}&daddr=${destination}&output=embed`;
  }
}

export default Location;

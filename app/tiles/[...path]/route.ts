/**
 * OpenFreeMap through our own origin, with our own cache in front of it.
 *
 * The travel map asks for its style, tiles, fonts and sprites here instead of from OpenFreeMap
 * directly (see `transformRequest` in Travel/Map/MapLibreMap). Two layers keep repeat views off the upstream:
 *
 *   - this process keeps every response in a byte-capped LRU, so one visitor's tiles serve the
 *     next, and a short OpenFreeMap outage only costs the views that need a tile nobody has seen;
 *   - every response carries a long Cache-Control, so a reload is served by the browser and never
 *     reaches us at all. Tiles are versioned in their path, so those are immutable.
 *
 * Kept in memory rather than in Next's fetch cache: that writes to disk with no eviction, and the
 * tile version changes weekly, so it would grow without bound on the droplet.
 *
 * Only OpenFreeMap's own paths are allowed, so this is not an open proxy.
 */

const UPSTREAM = 'https://tiles.openfreemap.org';

const DAY = 60 * 60 * 24;

// what may be fetched, and how long the browser and this cache may keep it
const RULES: { pattern: RegExp; seconds: number; immutable?: boolean }[] = [
  { pattern: /^planet\/[\w-]+\/\d+\/\d+\/\d+\.pbf$/, seconds: 365 * DAY, immutable: true },
  { pattern: /^natural_earth\/ne2sr\/\d+\/\d+\/\d+\.png$/, seconds: 30 * DAY },
  { pattern: /^fonts\/[\w ,-]+\/\d+-\d+\.pbf$/, seconds: 7 * DAY },
  { pattern: /^sprites\/\w+\/ofm(@2x)?\.(json|png)$/, seconds: 7 * DAY },
  { pattern: /^styles\/(dark|positron)$/, seconds: DAY },
  // the tilejson names the current tile version, so it stays short to pick up a new one
  { pattern: /^planet$/, seconds: 60 * 60 },
];

const MAX_BYTES = 64 * 1024 * 1024;
const MAX_ENTRY_BYTES = 4 * 1024 * 1024;

type Entry = {
  body: ArrayBuffer;
  contentType: string;
  expires: number;
};

// a Map iterates in insertion order, so re-inserting on a hit makes the first key the coldest
const cache = new Map<string, Entry>();
let cachedBytes = 0;

// concurrent misses for the same path share one upstream request
const inflight = new Map<string, Promise<Entry | null>>();

const remember = (path: string, entry: Entry) => {
  if (entry.body.byteLength > MAX_ENTRY_BYTES) {
    return;
  }

  const existing = cache.get(path);
  if (existing) {
    cachedBytes -= existing.body.byteLength;
    cache.delete(path);
  }

  cache.set(path, entry);
  cachedBytes += entry.body.byteLength;

  for (const [key, value] of cache) {
    if (cachedBytes <= MAX_BYTES) {
      break;
    }
    cache.delete(key);
    cachedBytes -= value.body.byteLength;
  }
};

const recall = (path: string): Entry | null => {
  const entry = cache.get(path);

  if (!entry) {
    return null;
  }

  cache.delete(path);

  if (entry.expires < Date.now()) {
    cachedBytes -= entry.body.byteLength;
    return null;
  }

  cache.set(path, entry);
  return entry;
};

const fetchUpstream = async (path: string, seconds: number): Promise<Entry | null> => {
  // font stacks carry spaces; commas between fonts stay literal, as the upstream expects
  const encoded = path.split('/').map((segment) => encodeURIComponent(segment).replace(/%2C/g, ',')).join('/');
  const response = await fetch(`${UPSTREAM}/${encoded}`, { cache: 'no-store' });

  if (!response.ok) {
    return null;
  }

  const entry = {
    body: await response.arrayBuffer(),
    contentType: response.headers.get('content-type') || 'application/octet-stream',
    expires: Date.now() + seconds * 1000,
  };

  remember(path, entry);

  return entry;
};

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join('/');
  const rule = RULES.find((r) => r.pattern.test(path));

  if (!rule || path.includes('..')) {
    return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }

  let status = 'hit';
  let entry = recall(path);

  if (!entry) {
    status = 'miss';

    let pending = inflight.get(path);

    if (!pending) {
      pending = fetchUpstream(path, rule.seconds).catch(() => null).finally(() => inflight.delete(path));
      inflight.set(path, pending);
    }

    entry = await pending;
  }

  if (!entry) {
    return new Response('Upstream unavailable', { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }

  return new Response(entry.body, {
    headers: {
      'Content-Type': entry.contentType,
      'Cache-Control': `public, max-age=${rule.seconds}${rule.immutable ? ', immutable' : ''}`,
      'X-Tile-Cache': status,
    },
  });
}

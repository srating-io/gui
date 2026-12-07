import { readFile } from 'fs/promises';
import path from 'path';

/**
 * MapLibre's web worker, served from the installed package.
 *
 * maplibre-gl 6 loads its worker as a separate module next to its own file, which a bundler cannot
 * see, so under Turbopack the default worker url points into a chunk folder and 404s. The travel
 * map points `setWorkerUrl` here instead. Read from node_modules rather than copied into public, so
 * it can never drift from the version the page runs; the page puts that version in the query, which
 * is what lets this be cached as immutable.
 */

const FILES: Record<string, string> = {
  'maplibre-gl-worker.mjs': 'maplibre-gl-worker.mjs',
};

const cache = new Map<string, Buffer>();

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;

  if (!(file in FILES)) {
    return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }

  let body = cache.get(file);

  if (!body) {
    body = await readFile(path.join(process.cwd(), 'node_modules', 'maplibre-gl', 'dist', FILES[file]));
    cache.set(file, body);
  }

  return new Response(new Uint8Array(body), {
    headers: {
      'Content-Type': 'text/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

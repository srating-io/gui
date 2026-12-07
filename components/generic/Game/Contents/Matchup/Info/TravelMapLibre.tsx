'use client';

import 'maplibre-gl/dist/maplibre-gl.css';

import React, { useEffect, useRef } from 'react';
import type { LngLatBoundsLike, Map as MaplibreMap } from 'maplibre-gl';
import { useTheme } from '@esmalley/react-material-ui';
import { ALL_ROUTES, MAP_HEIGHT, TravelMapProviderProps } from './travelMapShared';

const UPSTREAM = 'https://tiles.openfreemap.org/';

// a travel map, not a street map; also keeps the tile cache to a bounded set of zooms
const MAX_ZOOM = 10;

type LngLat = [number, number];

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

/**
 * Points along the great circle from one place to another. A straight line on a mercator map is
 * not the route a plane flies, and the bow is what makes a cross-country trip read as one.
 */
export const getGreatCircle = (from: LngLat, to: LngLat, steps = 64): LngLat[] => {
  const [lng1, lat1] = [toRadians(from[0]), toRadians(from[1])];
  const [lng2, lat2] = [toRadians(to[0]), toRadians(to[1])];

  const distance = 2 * Math.asin(Math.sqrt(
    Math.sin((lat2 - lat1) / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin((lng2 - lng1) / 2) ** 2,
  ));

  if (distance === 0) {
    return [from, to];
  }

  const points: LngLat[] = [];

  for (let i = 0; i <= steps; i++) {
    const fraction = i / steps;
    const a = Math.sin((1 - fraction) * distance) / Math.sin(distance);
    const b = Math.sin(fraction * distance) / Math.sin(distance);
    const x = a * Math.cos(lat1) * Math.cos(lng1) + b * Math.cos(lat2) * Math.cos(lng2);
    const y = a * Math.cos(lat1) * Math.sin(lng1) + b * Math.cos(lat2) * Math.sin(lng2);
    const z = a * Math.sin(lat1) + b * Math.sin(lat2);

    points.push([toDegrees(Math.atan2(y, x)), toDegrees(Math.atan2(z, Math.sqrt(x * x + y * y)))]);
  }

  return points;
};

const getBounds = (points: LngLat[]): LngLatBoundsLike => {
  const lngs = points.map((p) => p[0]);
  const lats = points.map((p) => p[1]);
  return [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]];
};

/**
 * The trips on MapLibre over OpenFreeMap tiles: free, keyless, and fetched through our own `/tiles`
 * route, which caches them, so a reload costs nothing upstream. Each trip is a great circle in the
 * team's color with a dot where it started, ending at the venue's white dot.
 *
 * MapLibre is a large bundle, so it is only loaded once the map scrolls into view.
 */
const TravelMapLibre = ({ venue, routes, selected, onUnavailable }: TravelMapProviderProps) => {
  const theme = useTheme();
  const dark = theme.mode === 'dark';

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MaplibreMap | null>(null);
  // isStyleLoaded() goes false whenever tiles are loading, so the layers' existence is tracked here
  const layersRef = useRef(false);
  const startedRef = useRef(false);
  const selectedRef = useRef(selected);

  const venuePoint: LngLat = [venue.long, venue.lat];
  const paths = routes.map((route) => getGreatCircle([route.from.long, route.from.lat], venuePoint));

  const fitTo = (team_id: string, animate = true) => {
    const map = mapRef.current;

    if (!map || !layersRef.current) {
      return;
    }

    const visiblePoints: LngLat[] = [venuePoint];

    routes.forEach((route, index) => {
      const visible = team_id === ALL_ROUTES || route.team_id === team_id;

      for (const layer of [`route-casing-${index}`, `route-line-${index}`, `route-origin-${index}`]) {
        map.setLayoutProperty(layer, 'visibility', visible ? 'visible' : 'none');
      }

      if (visible) {
        visiblePoints.push(...paths[index]);
      }
    });

    map.fitBounds(getBounds(visiblePoints), { padding: 48, maxZoom: 8, animate });
  };

  const build = async () => {
    try {
      const maplibregl = await import('maplibre-gl');

      if (!containerRef.current) {
        return;
      }

      // its default worker url points next to its own file, which the bundle moved; see app/maplibre
      maplibregl.setWorkerUrl(`${window.location.origin}/maplibre/maplibre-gl-worker.mjs?v=${maplibregl.getVersion()}`);

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: `${UPSTREAM}styles/${dark ? 'dark' : 'positron'}`,
        bounds: getBounds([venuePoint, ...paths.flat()]),
        fitBoundsOptions: { padding: 48, maxZoom: 8 },
        maxZoom: MAX_ZOOM,
        // credited under the map by TravelMap instead, where it is always visible without covering it
        attributionControl: false,
        cooperativeGestures: true,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        // every style, tile, font and sprite request goes through our cache instead
        transformRequest: (url) => (url.startsWith(UPSTREAM) ? { url: `${window.location.origin}/tiles/${url.slice(UPSTREAM.length)}` } : undefined),
      });

      mapRef.current = map;
      map.touchZoomRotate.disableRotation();
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

      let styleArrived = false;

      const fail = () => {
        window.clearTimeout(timeout);

        if (styleArrived || !mapRef.current) {
          return;
        }

        map.remove();
        mapRef.current = null;
        onUnavailable();
      };

      /**
       * Only a style that never arrives is a failure; a missing tile is just a gap in the basemap.
       * Timed to the style rather than to `load`, which waits for a painted frame, and a background
       * tab paints about once a second, so a slow tab would otherwise give up on a working map.
       */
      const timeout = window.setTimeout(fail, 15000);

      map.once('styledata', () => {
        styleArrived = true;
        window.clearTimeout(timeout);
      });

      map.on('error', fail);

      map.on('load', () => {
        // a casing under each line keeps a dark team color readable on the dark map, a light one on light
        const casing = dark ? '#ffffff' : '#212121';

        routes.forEach((route, index) => {
          map.addSource(`route-${index}`, {
            type: 'geojson',
            data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: paths[index] } },
          });

          map.addLayer({
            id: `route-casing-${index}`,
            type: 'line',
            source: `route-${index}`,
            layout: { 'line-cap': 'round', 'line-join': 'round' },
            paint: { 'line-color': casing, 'line-opacity': 0.5, 'line-width': 7 },
          });
          map.addLayer({
            id: `route-line-${index}`,
            type: 'line',
            source: `route-${index}`,
            layout: { 'line-cap': 'round', 'line-join': 'round' },
            paint: { 'line-color': route.color, 'line-width': 3 },
          });
        });

        // a dot where each trip started, in the team's color
        routes.forEach((route, index) => {
          map.addSource(`origin-${index}`, {
            type: 'geojson',
            data: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [route.from.long, route.from.lat] } },
          });
          map.addLayer({
            id: `route-origin-${index}`,
            type: 'circle',
            source: `origin-${index}`,
            paint: {
              'circle-radius': 6, 'circle-color': route.color, 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 2,
            },
          });
        });

        // the venue last, so both routes end under it
        map.addSource('venue', {
          type: 'geojson',
          data: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: venuePoint } },
        });
        map.addLayer({
          id: 'venue',
          type: 'circle',
          source: 'venue',
          paint: {
            'circle-radius': 7, 'circle-color': '#ffffff', 'circle-stroke-color': '#212121', 'circle-stroke-width': 2,
          },
        });

        layersRef.current = true;
        fitTo(selectedRef.current, false);
      });
    } catch {
      onUnavailable();
    }
  };

  useEffect(() => {
    if (!containerRef.current) {
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting) && !startedRef.current) {
        startedRef.current = true;
        observer.disconnect();
        build();
      }
    }, { rootMargin: '200px' });

    observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    selectedRef.current = selected;
    fitTo(selected);
  }, [selected]);

  // the map owns a webgl context, which the browser caps; release it with the card
  useEffect(() => () => {
    mapRef.current?.remove();
    mapRef.current = null;
  }, []);

  return (
    <div
      ref = {containerRef}
      role = 'img'
      aria-label = {`Trips to ${venue.name || 'the venue'}`}
      style = {{ height: MAP_HEIGHT, backgroundColor: dark ? '#191a1a' : '#e5e5e5' }}
    />
  );
};

export default TravelMapLibre;

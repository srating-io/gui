'use client';

/// <reference types="google.maps" />

import React, { useEffect, useRef } from 'react';
import GoogleMaps from '@/components/helpers/GoogleMaps';
import { useClientAPI } from '@/components/clientAPI';
import { useTheme } from '@esmalley/react-material-ui';
import { MapUsage } from '@srating-io/types';
import { ALL_ROUTES, MAP_HEIGHT, TravelMapProviderProps } from './travelMapShared';

/**
 * The trips on google maps, for signed in visitors. A map load is billed, so one is only made once
 * the map scrolls into view and map_usage allows it; when it does not, or google turns the key away,
 * TravelMap falls back to the free MapLibre map.
 */
const TravelMapGoogle = ({ venue, routes, selected, onUnavailable }: TravelMapProviderProps) => {
  const theme = useTheme();
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const boundsRef = useRef<typeof google.maps.LatLngBounds | null>(null);
  const lineRefs = useRef<Record<string, google.maps.Polyline[]>>({});
  const startedRef = useRef(false);
  const selectedRef = useRef(selected);

  const fitTo = (team_id: string) => {
    const map = mapRef.current;
    const LatLngBounds = boundsRef.current;

    if (!map || !LatLngBounds) {
      return;
    }

    const bounds = new LatLngBounds();
    bounds.extend({ lat: venue.lat, lng: venue.long });

    for (const route of routes) {
      const visible = team_id === ALL_ROUTES || route.team_id === team_id;
      lineRefs.current[route.team_id]?.forEach((line) => line.setVisible(visible));

      if (visible) {
        bounds.extend({ lat: route.from.lat, lng: route.from.long });
      }
    }

    map.fitBounds(bounds, 48);
  };

  const build = async () => {
    try {
      if (!key) {
        onUnavailable();
        return;
      }

      const claim: MapUsage.claimResults = await useClientAPI({ class: 'map_usage', function: 'claim', arguments: { sku: 'dynamic_maps' } });

      if (!claim || 'error' in claim || !claim.allowed) {
        onUnavailable();
        return;
      }

      await GoogleMaps.load(key);

      const { Map, Polyline } = await google.maps.importLibrary('maps') as google.maps.MapsLibrary;
      const { LatLngBounds, SymbolPath } = await google.maps.importLibrary('core') as google.maps.CoreLibrary;

      if (!containerRef.current) {
        return;
      }

      const map = new Map(containerRef.current, {
        center: { lat: venue.lat, lng: venue.long },
        zoom: 6,
        disableDefaultUI: true,
        zoomControl: true,
        clickableIcons: false,
        gestureHandling: 'cooperative',
        colorScheme: (theme.mode === 'dark' ? 'DARK' : 'LIGHT') as google.maps.MapOptions['colorScheme'],
      });

      const dot = (fillColor: string, strokeColor: string): google.maps.Symbol => ({
        path: SymbolPath.CIRCLE, scale: 6, fillColor, fillOpacity: 1, strokeColor, strokeWeight: 2,
      });

      // a casing under each line keeps a dark team color readable on the dark map, and a light one on the light map
      const casingColor = theme.mode === 'dark' ? '#ffffff' : '#212121';

      for (const route of routes) {
        const path = [{ lat: route.from.lat, lng: route.from.long }, { lat: venue.lat, lng: venue.long }];

        lineRefs.current[route.team_id] = [
          new Polyline({
            map, path, geodesic: true, strokeColor: casingColor, strokeOpacity: 0.6, strokeWeight: 7, clickable: false,
          }),
          new Polyline({
            map,
            path,
            geodesic: true,
            strokeColor: route.color,
            strokeOpacity: 1,
            strokeWeight: 3,
            clickable: false,
            icons: [
              { icon: dot(route.color, '#ffffff'), offset: '0%' },
              { icon: dot('#ffffff', '#212121'), offset: '100%' },
            ],
          }),
        ];
      }

      mapRef.current = map;
      boundsRef.current = LatLngBounds;
      fitTo(selectedRef.current);
    } catch {
      onUnavailable();
    }
  };

  useEffect(() => {
    if (!containerRef.current) {
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      // once only, a second claim would count a load google never billed
      if (entries.some((entry) => entry.isIntersecting) && !startedRef.current) {
        startedRef.current = true;
        observer.disconnect();
        build();
      }
    }, { rootMargin: '200px' });

    observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, []);

  useEffect(() => GoogleMaps.onAuthFailure(onUnavailable), []);

  useEffect(() => {
    selectedRef.current = selected;
    fitTo(selected);
  }, [selected]);

  return (
    <div
      ref = {containerRef}
      role = 'img'
      aria-label = {`Trips to ${venue.name || 'the venue'}`}
      style = {{ height: MAP_HEIGHT, backgroundColor: theme.grey[300] }}
    />
  );
};

export default TravelMapGoogle;

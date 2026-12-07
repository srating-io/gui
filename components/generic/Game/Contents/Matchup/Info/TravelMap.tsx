'use client';

/// <reference types="google.maps" />

import React, { useEffect, useRef, useState } from 'react';
import GoogleMaps from '@/components/helpers/GoogleMaps';
import HelperLocation from '@/components/helpers/Location';
import MapEmbed from '@/components/generic/MapEmbed';
import { useClientAPI } from '@/components/clientAPI';
import { Chip, Typography, useTheme } from '@esmalley/react-material-ui';
import { General, MapUsage } from '@srating-io/types';
import { formatMiles } from './TravelLog';

export type TravelRoute = {
  team_id: string;
  name: string;
  color: string;
  from: General.Location;
  miles: number;
};

const HEIGHT = 300;
const ALL = 'all';

/** A team's line in the legend, ringed so a dark team color still shows on the dark paper. */
export const RouteSwatch = ({ color, style }: { color: string; style?: React.CSSProperties }) => {
  const theme = useTheme();

  return (
    <span style = {{
      display: 'inline-block', flexShrink: 0, width: 14, height: 4, borderRadius: 2, backgroundColor: color, marginRight: 6, boxShadow: `0 0 0 1px ${theme.grey[500]}`, ...style,
    }} />
  );
};

/**
 * Every team's trip to the venue on one map, a great circle per team in its color. A map load is
 * billed, so it is only made once the map scrolls into view and map_usage allows it; otherwise,
 * or when google turns the key away, it falls back to the free embed, which draws one trip at a time.
 */
const TravelMap = (
  {
    venue,
    routes,
    padding,
  }:
  {
    venue: General.Location;
    routes: TravelRoute[];
    padding: number;
  },
) => {
  const theme = useTheme();
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;

  const containerRef = useRef<HTMLDivElement>(null);
  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const boundsRef = useRef<typeof google.maps.LatLngBounds | null>(null);
  const lineRefs = useRef<Record<string, google.maps.Polyline[]>>({});
  const startedRef = useRef(false);

  // nothing to draw without a route, and the embed pins a venue for free
  const [mode, setMode] = useState<'pending' | 'map' | 'fallback'>(key && routes.length ? 'pending' : 'fallback');
  const [selected, setSelected] = useState<string>(routes.length > 1 ? ALL : (routes[0]?.team_id || ALL));

  const fitTo = (team_id: string) => {
    const map = mapRef.current;
    const LatLngBounds = boundsRef.current;

    if (!map || !LatLngBounds) {
      return;
    }

    const bounds = new LatLngBounds();
    bounds.extend({ lat: venue.lat, lng: venue.long });

    for (const route of routes) {
      const visible = team_id === ALL || route.team_id === team_id;
      lineRefs.current[route.team_id]?.forEach((line) => line.setVisible(visible));

      if (visible) {
        bounds.extend({ lat: route.from.lat, lng: route.from.long });
      }
    }

    map.fitBounds(bounds, 48);
  };

  const build = async () => {
    try {
      const claim: MapUsage.claimResults = await useClientAPI({ class: 'map_usage', function: 'claim', arguments: { sku: 'dynamic_maps' } });

      if (!claim || 'error' in claim || !claim.allowed) {
        setMode('fallback');
        return;
      }

      await GoogleMaps.load(key as string);

      const { Map, Polyline } = await google.maps.importLibrary('maps') as google.maps.MapsLibrary;
      const { LatLngBounds, SymbolPath } = await google.maps.importLibrary('core') as google.maps.CoreLibrary;

      if (!mapElementRef.current) {
        return;
      }

      const map = new Map(mapElementRef.current, {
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
      setMode('map');
      fitTo(selected);
    } catch {
      setMode('fallback');
    }
  };

  useEffect(() => {
    if (mode !== 'pending' || !containerRef.current) {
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
  }, [mode]);

  useEffect(() => GoogleMaps.onAuthFailure(() => setMode('fallback')), []);

  const handleSelect = (team_id: string) => {
    setSelected(team_id);
    fitTo(team_id);
  };

  const getFallbackSrc = () => {
    const route = routes.find((r) => r.team_id === selected) || routes[0];
    return (route && HelperLocation.getRouteEmbedUrl(route.from, venue)) || HelperLocation.getPlaceEmbedUrl(venue);
  };

  const chips: { value: string; title: string }[] = routes.length > 1 ?
    [
      // the embed draws one trip at a time, so "both" is only offered on the real map
      ...(mode === 'fallback' ? [] : [{ value: ALL, title: 'Both' }]),
      ...routes.map((route) => ({ value: route.team_id, title: route.name })),
    ] :
    [];

  const fallbackSelected = mode === 'fallback' && selected === ALL ? routes[0]?.team_id : selected;

  return (
    <div ref = {containerRef} style = {{ marginTop: 12 }}>
      {
        chips.length ?
          <div style = {{ display: 'flex', flexWrap: 'wrap', marginBottom: 8 }}>
            {chips.map((chip) => (
              <Chip
                key = {chip.value}
                style = {{ margin: '0px 5px 0px 0px' }}
                filled = {(mode === 'fallback' ? fallbackSelected : selected) === chip.value}
                value = {chip.value}
                onClick = {() => handleSelect(chip.value)}
                title = {chip.title}
              />
            ))}
          </div>
          : ''
      }
      <div style = {{ margin: `0px -${padding}px` }}>
        {
          mode === 'fallback' ?
            <MapEmbed src = {getFallbackSrc()} title = {`Map of ${venue.name || 'the venue'}`} height = {HEIGHT} borderRadius = {0} /> :
            <div ref = {mapElementRef} role = 'img' aria-label = {`Trips to ${venue.name || 'the venue'}`} style = {{ height: HEIGHT, backgroundColor: theme.grey[300] }} />
        }
      </div>
      {
        routes.length ?
          <div style = {{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 8 }}>
            {routes.map((route) => (
              <div key = {route.team_id} style = {{ display: 'flex', alignItems: 'center' }}>
                <RouteSwatch color = {route.color} />
                <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
                  {route.name} · {formatMiles(route.miles)} from {HelperLocation.getCityState(route.from)}
                </Typography>
              </div>
            ))}
          </div>
          : ''
      }
    </div>
  );
};

export default TravelMap;

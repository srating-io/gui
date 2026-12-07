'use client';

import React, { useEffect, useState } from 'react';
import HelperLocation from '@/components/helpers/Location';
import MapEmbed from '@/components/generic/MapEmbed';
import { useAppSelector } from '@/redux/hooks';
import { Chip, Typography, useTheme } from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';
import RouteSwatch from './RouteSwatch';
import { formatMiles } from './TravelLog';
import TravelMapGoogle from './TravelMapGoogle';
import TravelMapLibre from './TravelMapLibre';
import { ALL_ROUTES, MAP_HEIGHT, TravelRoute } from './travelMapShared';

export type { TravelRoute } from './travelMapShared';

type Provider = 'google' | 'maplibre' | 'embed';

// each provider's fallback, down to the embed, which needs nothing but a venue
const NEXT_PROVIDER: Record<Provider, Provider> = {
  google: 'maplibre',
  maplibre: 'embed',
  embed: 'embed',
};

/**
 * Every team's trip to the venue on one map, with the chips to pick a trip, the legend and the
 * credits around it.
 *
 * Signed in visitors get google, which is billed per load and capped by map_usage; everyone else
 * gets the free MapLibre map. Whichever cannot draw hands over to the next: google to MapLibre,
 * MapLibre to the google embed, which draws one trip at a time.
 *
 * The session lives in localStorage, which the server cannot see, so the provider is only chosen
 * once mounted; until then both renders agree on an empty box of the same height.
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
  const session_id = useAppSelector((state) => state.userReducer.session_id);

  const [provider, setProvider] = useState<Provider | null>(null);
  const [selected, setSelected] = useState<string>(routes.length > 1 ? ALL_ROUTES : (routes[0]?.team_id || ALL_ROUTES));

  useEffect(() => {
    if (!routes.length) {
      // nothing to draw, and the embed pins a venue on its own
      setProvider('embed');
    } else {
      setProvider(session_id && process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ? 'google' : 'maplibre');
    }
  }, [session_id, routes.length]);

  const handleUnavailable = () => setProvider((current) => (current ? NEXT_PROVIDER[current] : current));

  const getFallbackSrc = () => {
    const route = routes.find((r) => r.team_id === selected) || routes[0];
    return (route && HelperLocation.getRouteEmbedUrl(route.from, venue)) || HelperLocation.getPlaceEmbedUrl(venue);
  };

  const getMap = () => {
    if (provider === 'google') {
      return <TravelMapGoogle venue = {venue} routes = {routes} selected = {selected} onUnavailable = {handleUnavailable} />;
    }

    if (provider === 'maplibre') {
      return <TravelMapLibre venue = {venue} routes = {routes} selected = {selected} onUnavailable = {handleUnavailable} />;
    }

    if (provider === 'embed') {
      return <MapEmbed src = {getFallbackSrc()} title = {`Map of ${venue.name || 'the venue'}`} height = {MAP_HEIGHT} borderRadius = {0} />;
    }

    return <div style = {{ height: MAP_HEIGHT, backgroundColor: theme.mode === 'dark' ? '#191a1a' : '#e5e5e5' }} />;
  };

  const chips: { value: string; title: string }[] = routes.length > 1 ?
    [
      // the embed draws one trip at a time, so "both" is only offered on a real map
      ...(provider === 'embed' ? [] : [{ value: ALL_ROUTES, title: 'Both' }]),
      ...routes.map((route) => ({ value: route.team_id, title: route.name })),
    ] :
    [];

  const chipSelected = provider === 'embed' && selected === ALL_ROUTES ? routes[0]?.team_id : selected;

  const linkStyle: React.CSSProperties = { color: theme.text.secondary };

  return (
    <div style = {{ marginTop: 12 }}>
      {
        chips.length ?
          <div style = {{ display: 'flex', flexWrap: 'wrap', marginBottom: 8 }}>
            {chips.map((chip) => (
              <Chip
                key = {chip.value}
                style = {{ margin: '0px 5px 0px 0px' }}
                filled = {chipSelected === chip.value}
                value = {chip.value}
                onClick = {() => setSelected(chip.value)}
                title = {chip.title}
              />
            ))}
          </div>
          : ''
      }
      <div style = {{ margin: `0px -${padding}px` }}>
        {getMap()}
      </div>
      {
        // openstreetmap asks for credit that is visible without a click, so it sits under the map
        // rather than in a collapsed control on it; google and the embed credit themselves
        provider === 'maplibre' ?
          <Typography type = 'caption' style = {{ display: 'block', textAlign: 'right', color: theme.text.secondary, fontSize: 11, marginTop: 2 }}>
            <a href = 'https://openfreemap.org' target = '_blank' rel = 'noreferrer' style = {linkStyle}>OpenFreeMap</a>
            {' '}<a href = 'https://www.openmaptiles.org/' target = '_blank' rel = 'noreferrer' style = {linkStyle}>© OpenMapTiles</a>
            {' '}Data from <a href = 'https://www.openstreetmap.org/copyright' target = '_blank' rel = 'noreferrer' style = {linkStyle}>OpenStreetMap</a>
          </Typography>
          : ''
      }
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

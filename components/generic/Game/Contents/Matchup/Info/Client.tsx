'use client';

import React from 'react';
import LocationCard from '@/components/generic/LocationCard';
import HelperGame from '@/components/helpers/Game';
import HelperLocation from '@/components/helpers/Location';
import { getNavHeaderHeight, getSubNavHeaderHeight } from '@/components/generic/Game/NavBar';
import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import FlightIcon from '@esmalley/react-material-icons/Flight';
import {
  LinearProgress, Paper, Slab, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { Game, General } from '@srating-io/types';

const maxWidth = 600;

const ClientSkeleton = () => {
  const theme = useTheme();
  const paddingTop = getNavHeaderHeight() + getSubNavHeaderHeight();

  const heightToRemove = paddingTop + footerNavigationHeight + headerBarHeight + 160;
  return (
    <div style = {{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      height: `calc(100vh - ${heightToRemove}px)`,
    }}>
      <LinearProgress color = {theme.secondary.main} containerStyle={{ width: '50%' }} />
    </div>
  );
};

const formatMiles = (miles: number) => `${Math.round(miles).toLocaleString()} mi`;

const formatTravel = (miles: number | null) => {
  if (miles === null) {
    return '-';
  }
  return miles === 0 ? 'Home' : formatMiles(miles);
};

const Client = (
  {
    game,
    locations,
    team_id_x_location_id,
  }:
  {
    game: Game.GameWithOddsAndTeams;
    locations: General.Locations;
    team_id_x_location_id: {[team_id: string]: string};
  },
) => {
  const theme = useTheme();

  const Game = new HelperGame({
    game,
  });

  const venue = (game.location_id && locations[game.location_id]) || null;

  const getHomeVenue = (team_id: string) => {
    const location_id = team_id_x_location_id[team_id];
    return (location_id && locations[location_id]) || null;
  };

  const sides = [
    { side: 'away', team_id: game.away_team_id },
    { side: 'home', team_id: game.home_team_id },
  ].map(({ side, team_id }) => {
    const homeVenue = getHomeVenue(team_id);
    // the same venue is 0 miles even when it has no coordinates worth trusting
    const miles = (homeVenue && venue && homeVenue.location_id === venue.location_id) ? 0 : HelperLocation.getDistanceMiles(homeVenue, venue);

    return {
      side,
      name: Game.getTeamName(side),
      homeVenue,
      miles,
    };
  });

  const [away, home] = sides;

  const getTravelSummary = (): string | null => {
    if (away.miles === null || home.miles === null) {
      return null;
    }

    if (away.miles === home.miles) {
      return 'Both teams traveled the same distance';
    }

    const farther = away.miles > home.miles ? away : home;
    const closer = away.miles > home.miles ? home : away;

    if (closer.miles === 0) {
      return `${farther.name} traveled ${formatMiles(farther.miles as number)} to get here`;
    }

    return `${farther.name} traveled ${formatMiles((farther.miles as number) - (closer.miles as number))} farther than ${closer.name}`;
  };

  const homeVenuesApart = HelperLocation.getDistanceMiles(away.homeVenue, home.homeVenue);
  const travelSummary = getTravelSummary();

  const getCapacityPercent = (): string | null => {
    if (!venue || !venue.capacity || !game.attendance) {
      return null;
    }

    return `${Math.round((game.attendance / venue.capacity) * 100)}%`;
  };

  const capacityPercent = getCapacityPercent();

  return (
    <div style = {{ padding: '10px 5px 20px 5px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <LocationCard title = 'Venue' location = {venue} style = {{ maxWidth, width: '100%', margin: 'auto' }}>
        <Slab label = 'Site' primary = {Game.isNeutralSite() ? 'Neutral' : `${home.name} home`} />
        {game.attendance ? <Slab label = 'Attendance' primary = {game.attendance.toLocaleString()} /> : ''}
        {capacityPercent ? <Slab label = 'Of capacity' primary = {capacityPercent} /> : ''}
        {Game.getNetwork() ? <Slab label = 'Network' primary = {Game.getNetwork() as string} /> : ''}
      </LocationCard>

      <Paper elevation = {3} style = {{ padding: 16, maxWidth, width: '100%', margin: 'auto' }}>
        <div style = {{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
          <FlightIcon style = {{ color: theme.info.main, fontSize: 24, marginRight: 5 }} />
          <Typography type = 'subtitle2'>Travel</Typography>
        </div>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 6 }}>Straight-line miles from each team&apos;s home venue</Typography>
        {sides.map((row) => (
          <div key = {row.side} style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0px' }}>
            <div style = {{ minWidth: 0 }}>
              <Typography type = 'body1'>{row.name}</Typography>
              <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
                {row.homeVenue ? [row.homeVenue.name, HelperLocation.getCityState(row.homeVenue)].filter(Boolean).join(' · ') : 'Home venue unknown'}
              </Typography>
            </div>
            <Typography type = 'h6' style = {{ whiteSpace: 'nowrap', marginLeft: 12 }}>
              {formatTravel(row.miles)}
            </Typography>
          </div>
        ))}
        {travelSummary ? <Typography type = 'body2' style = {{ marginTop: 8 }}>{travelSummary}</Typography> : ''}
        {
          homeVenuesApart !== null && homeVenuesApart > 0 ?
            <Typography type = 'caption' style = {{ color: theme.text.secondary }}>Home venues are {formatMiles(homeVenuesApart)} apart</Typography>
            : ''
        }
        {!venue ? <Typography type = 'caption' style = {{ color: theme.text.secondary }}>Distances need the game venue, which is unknown</Typography> : ''}
      </Paper>
    </div>
  );
};

export { Client, ClientSkeleton };

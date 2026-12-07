'use client';

import React from 'react';
import LocationCard from '@/components/generic/LocationCard';
import HelperGame from '@/components/helpers/Game';
import { getNavHeaderHeight, getSubNavHeaderHeight } from '@/components/generic/Game/NavBar';
import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import { LinearProgress, Slab, useTheme } from '@esmalley/react-material-ui';
import { Game, General } from '@srating-io/types';
import TravelCard from '@/components/generic/Travel/TravelCard';
import { TeamTravel } from '@/components/generic/Travel/legs';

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

const Client = (
  {
    game,
    locations,
    travels,
    teams,
  }:
  {
    game: Game.GameWithOddsAndTeams;
    locations: General.Locations;
    travels: TeamTravel[];
    teams: General.Teams;
  },
) => {
  const Game = new HelperGame({
    game,
  });

  const venue = (game.location_id && locations[game.location_id]) || null;
  const played = Game.isFinal();

  const getAttendance = () => {
    const attendance = game.attendance ? game.attendance.toLocaleString() : '-';

    // a venue without a known capacity reads better as attendance alone than "21,166 / -"
    if (!venue || !venue.capacity) {
      return <Slab label = 'Attendance' primary = {attendance} />;
    }

    return <Slab label = 'Attendance / capacity' primary = {`${attendance} / ${venue.capacity.toLocaleString()}`} />;
  };

  // a "home" game can still be off campus, like a team hosting in an nba arena
  const getSite = () => {
    if (Game.isNeutralSite()) {
      return 'Neutral';
    }

    const homeVenueID = travels.find((t) => t.team_id === game.home_team_id)?.home_location_id;
    const home = `${Game.getTeamNameShort('home')} home`;

    return homeVenueID && venue && venue.location_id !== homeVenueID ? `${home}, off campus` : home;
  };

  return (
    <div style = {{ padding: '10px 5px 20px 5px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <TravelCard game = {game} travels = {travels} teams = {teams} locations = {locations} style = {{ maxWidth, width: '100%', margin: 'auto' }} />
      <LocationCard title = 'Venue' location = {venue} showCapacity = {!played} style = {{ maxWidth, width: '100%', margin: 'auto' }}>
        {played ? getAttendance() : ''}
        <Slab label = 'Site' primary = {getSite()} />
        {Game.getNetwork() ? <Slab label = 'Network' primary = {Game.getNetwork() as string} /> : ''}
      </LocationCard>

    </div>
  );
};

export { Client, ClientSkeleton };

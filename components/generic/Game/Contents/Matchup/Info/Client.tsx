'use client';

import React from 'react';
import LocationCard from '@/components/generic/LocationCard';
import HelperGame from '@/components/helpers/Game';
import { getNavHeaderHeight, getSubNavHeaderHeight } from '@/components/generic/Game/NavBar';
import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import { LinearProgress, Slab, useTheme } from '@esmalley/react-material-ui';
import { Game, General } from '@srating-io/types';
import Travel from './Travel';
import { TeamTravel } from './travelData';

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
    const capacity = venue && venue.capacity ? venue.capacity.toLocaleString() : '-';
    return `${attendance} / ${capacity}`;
  };

  return (
    <div style = {{ padding: '10px 5px 20px 5px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <LocationCard title = 'Venue' location = {venue} showCapacity = {!played} style = {{ maxWidth, width: '100%', margin: 'auto' }}>
        {played ? <Slab label = 'Attendance / capacity' primary = {getAttendance()} /> : ''}
        <Slab label = 'Site' primary = {Game.isNeutralSite() ? 'Neutral' : `${Game.getTeamNameShort('home')} home`} />
        {Game.getNetwork() ? <Slab label = 'Network' primary = {Game.getNetwork() as string} /> : ''}
      </LocationCard>

      <Travel game = {game} travels = {travels} teams = {teams} locations = {locations} style = {{ maxWidth, width: '100%', margin: 'auto' }} />
    </div>
  );
};

export { Client, ClientSkeleton };

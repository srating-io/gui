'use client';

import React, { useState } from 'react';
import HelperLocation from '@/components/helpers/Location';
import HelperTeam from '@/components/helpers/Team';
import MapEmbed from '@/components/generic/MapEmbed';
import FlightIcon from '@esmalley/react-material-icons/Flight';
import {
  Chip, Columns, Paper, Slab, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { Game, General } from '@srating-io/types';
import TravelLog, { formatMiles } from './TravelLog';
import { TeamTravel, TRAVEL_WINDOW_DAYS } from './travelData';

const formatFromHome = (miles: number | null) => {
  if (miles === null) {
    return '-';
  }
  return miles === 0 ? 'Home' : formatMiles(miles);
};

const Travel = (
  {
    game,
    travels,
    teams,
    locations,
    style,
  }:
  {
    game: Game.GameWithOddsAndTeams;
    travels: TeamTravel[];
    teams: General.Teams;
    locations: General.Locations;
    style?: React.CSSProperties;
  },
) => {
  const theme = useTheme();

  const venue = (game.location_id && locations[game.location_id]) || null;
  const gameDate = new Date((game.start_timestamp || 0) * 1000 || Date.now());

  const getName = (team_id: string) => {
    const team = teams[team_id];
    return team ? new HelperTeam({ team }).getNameShort() : 'Unknown';
  };

  // the team that went farther is the trip worth drawing
  const travelers = travels.filter((t) => (t.from_home_miles || 0) > 0);
  const farthest = [...travels].sort((a, b) => (b.from_home_miles || 0) - (a.from_home_miles || 0))[0];
  const [selectedTeamID, setSelectedTeamID] = useState<string>(farthest.team_id);
  const selected = travels.find((t) => t.team_id === selectedTeamID) || farthest;

  const getTimeZoneChange = (travel: TeamTravel): string => {
    const home = travel.home_location_id ? locations[travel.home_location_id] : null;
    const homeZone = HelperLocation.getTimeZone(home);
    const venueZone = HelperLocation.getTimeZone(venue);

    if (!homeZone || !venueZone) {
      return '-';
    }

    const homeOffset = HelperLocation.getUtcOffsetMinutes(homeZone, gameDate);
    const venueOffset = HelperLocation.getUtcOffsetMinutes(venueZone, gameDate);

    if (homeOffset === null || venueOffset === null || homeOffset === venueOffset) {
      return 'No change';
    }

    const hours = (venueOffset - homeOffset) / 60;

    return `${HelperLocation.getTimeZoneAbbreviation(homeZone, gameDate)} → ${HelperLocation.getTimeZoneAbbreviation(venueZone, gameDate)} (${hours > 0 ? '+' : ''}${hours} hr)`;
  };

  const getFromLastGame = (travel: TeamTravel): string => {
    const current = travel.legs.find((leg) => leg.is_current);

    if (travel.last_game_days_before === null) {
      return 'First game';
    }

    if (!current || current.miles === null) {
      return '-';
    }

    return `${current.miles === 0 ? 'Same venue' : formatMiles(current.miles)} · ${travel.last_game_days_before}d ago`;
  };

  const getSummary = (): string | null => {
    const [away, home] = travels;

    if (away.from_home_miles === null || home.from_home_miles === null) {
      return null;
    }

    if (away.from_home_miles === home.from_home_miles) {
      return 'Both teams traveled the same distance';
    }

    const farther = away.from_home_miles > home.from_home_miles ? away : home;
    const closer = farther === away ? home : away;

    if (closer.from_home_miles === 0) {
      return `${getName(farther.team_id)} traveled ${formatMiles(farther.from_home_miles as number)} to get here`;
    }

    return `${getName(farther.team_id)} traveled ${formatMiles((farther.from_home_miles as number) - (closer.from_home_miles as number))} farther than ${getName(closer.team_id)}`;
  };

  const getMap = () => {
    if (!venue) {
      return null;
    }

    const home = selected.home_location_id ? locations[selected.home_location_id] : null;
    const routeSrc = (home && selected.from_home_miles) ? HelperLocation.getRouteEmbedUrl(home, venue) : null;

    return (
      <div style = {{ marginTop: 12 }}>
        <MapEmbed
          src = {routeSrc || HelperLocation.getPlaceEmbedUrl(venue)}
          title = {routeSrc ? `${getName(selected.team_id)} trip to ${venue.name || 'the venue'}` : `Map of ${venue.name || 'the venue'}`}
        />
        {
          home && selected.from_home_miles && !routeSrc ?
            <Typography type = 'caption' style = {{ color: theme.text.secondary }}>No route to draw from {HelperLocation.getCityState(home)}, showing the venue</Typography>
            : ''
        }
      </div>
    );
  };

  const summary = getSummary();
  const maxMiles = Math.max(1, ...travels.flatMap((t) => t.legs.map((leg) => leg.miles || 0)));

  return (
    <div style = {style}>
    <Paper title = 'Travel' titleIcon = {<FlightIcon style = {{ color: theme.info.main, fontSize: 24 }} />} style = {{ padding: 16, textAlign: 'left' }}>
      <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block' }}>Straight-line miles</Typography>
      {summary ? <Typography type = 'body1' style = {{ marginTop: 4 }}>{summary}</Typography> : ''}

      {
        travelers.length > 1 ?
          <div style = {{ display: 'flex', marginTop: 8 }}>
            {travels.map((t) => (
              <Chip
                key = {t.team_id}
                style = {{ margin: '0px 5px 0px 0px' }}
                filled = {selected.team_id === t.team_id}
                value = {t.team_id}
                onClick = {() => setSelectedTeamID(t.team_id)}
                title = {getName(t.team_id)}
              />
            ))}
          </div>
          : ''
      }
      {getMap()}

      <Columns numberOfColumns = {2} breakPoint = {450} style = {{ marginTop: 12 }}>
        {travels.map((t) => (
          <div key = {t.team_id}>
            <Typography type = 'body1' style = {{ fontWeight: 600, marginBottom: 4 }}>{getName(t.team_id)}</Typography>
            <Slab label = 'From home' primary = {formatFromHome(t.from_home_miles)} />
            <Slab label = 'From last game' primary = {getFromLastGame(t)} />
            <Slab label = 'Time zone' primary = {getTimeZoneChange(t)} />
          </div>
        ))}
      </Columns>

      <Typography type = 'subtitle2' style = {{ marginTop: 16 }}>Recent travel, last {TRAVEL_WINDOW_DAYS} days</Typography>
      <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block' }}>Miles from the previous game&apos;s venue, dashed is this game</Typography>
      {travels.map((t) => (
        <TravelLog
          key = {t.team_id}
          name = {getName(t.team_id)}
          legs = {t.legs}
          maxMiles = {maxMiles}
          teams = {teams}
          locations = {locations}
        />
      ))}
    </Paper>
    </div>
  );
};

export default Travel;

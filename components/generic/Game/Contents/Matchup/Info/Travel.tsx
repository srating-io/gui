'use client';

import React, { useState } from 'react';
import HelperGame from '@/components/helpers/Game';
import HelperLocation from '@/components/helpers/Location';
import HelperTeam from '@/components/helpers/Team';
import MapEmbed from '@/components/generic/MapEmbed';
import FlightIcon from '@esmalley/react-material-icons/Flight';
import {
  Chip, Columns, Paper, Slab, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { Game, General } from '@srating-io/types';
import TravelLog, { formatMiles } from './TravelLog';
import { TeamTravel, TravelLeg, TRAVEL_WINDOW_DAYS } from './travelData';

const padding = 16;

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

  const Game = new HelperGame({
    game,
  });

  const venue = (game.location_id && locations[game.location_id]) || null;
  const gameDate = new Date((game.start_timestamp || 0) * 1000 || Date.now());
  const played = Game.isFinal() || Game.isInProgress();

  const getName = (team_id: string) => {
    const team = teams[team_id];
    return team ? new HelperTeam({ team }).getNameShort() : 'Unknown';
  };

  const getTrip = (travel: TeamTravel): TravelLeg | null => travel.legs.find((leg) => leg.is_current) || null;

  // the team that came farther is the trip worth drawing first
  const byMiles = [...travels].sort((a, b) => (getTrip(b)?.miles || 0) - (getTrip(a)?.miles || 0));
  const travelers = travels.filter((t) => (getTrip(t)?.miles || 0) > 0);
  const [selectedTeamID, setSelectedTeamID] = useState<string>(byMiles[0].team_id);
  const selected = travels.find((t) => t.team_id === selectedTeamID) || byMiles[0];

  const getOrigin = (travel: TeamTravel): string => {
    const trip = getTrip(travel);

    if (!trip || trip.miles === null || !trip.from_location_id) {
      return 'Starting point unknown';
    }

    if (trip.miles === 0) {
      return trip.at_home ? 'At their home venue' : 'Already here for their last game';
    }

    const place = HelperLocation.getCityState(locations[trip.from_location_id]);

    return trip.from_location_id === travel.home_location_id ? `From home, ${place}` : `From their last game in ${place}`;
  };

  const getRest = (travel: TeamTravel): string => {
    if (travel.rest_days === null) {
      return 'First game';
    }
    return `${travel.rest_days} day${travel.rest_days === 1 ? '' : 's'}`;
  };

  // body clock goes with the team, so the change is from where the trip starts
  const getTimeZoneChange = (travel: TeamTravel): string => {
    const trip = getTrip(travel);
    const origin = trip && trip.from_location_id ? locations[trip.from_location_id] : null;
    const originZone = HelperLocation.getTimeZone(origin);
    const venueZone = HelperLocation.getTimeZone(venue);

    if (!originZone || !venueZone) {
      return '-';
    }

    const originOffset = HelperLocation.getUtcOffsetMinutes(originZone, gameDate);
    const venueOffset = HelperLocation.getUtcOffsetMinutes(venueZone, gameDate);

    if (originOffset === null || venueOffset === null || originOffset === venueOffset) {
      return 'No change';
    }

    const hours = (venueOffset - originOffset) / 60;

    return `${hours > 0 ? '+' : ''}${hours} hr (${HelperLocation.getTimeZoneAbbreviation(originZone, gameDate)} → ${HelperLocation.getTimeZoneAbbreviation(venueZone, gameDate)})`;
  };

  const getSummary = (): string | null => {
    const [first, second] = byMiles;
    const farther = getTrip(first)?.miles;
    const closer = getTrip(second)?.miles;
    const verb = played ? 'traveled' : 'travels';

    if (farther === null || farther === undefined || closer === null || closer === undefined) {
      return null;
    }

    if (farther === closer) {
      return farther === 0 ? null : `Both teams ${verb.replace(/s$/, '')} ${formatMiles(farther)}`;
    }

    if (closer === 0) {
      return `${getName(first.team_id)} ${verb} ${formatMiles(farther)} to get here`;
    }

    return `${getName(first.team_id)} ${verb} ${formatMiles(farther - closer)} farther than ${getName(second.team_id)}`;
  };

  const getMap = () => {
    if (!venue) {
      return null;
    }

    const trip = getTrip(selected);
    const origin = trip && trip.miles && trip.from_location_id ? locations[trip.from_location_id] : null;
    const routeSrc = origin ? HelperLocation.getRouteEmbedUrl(origin, venue) : null;

    return (
      <div style = {{ margin: `12px -${padding}px 0px -${padding}px` }}>
        <MapEmbed
          src = {routeSrc || HelperLocation.getPlaceEmbedUrl(venue)}
          title = {routeSrc ? `${getName(selected.team_id)} trip to ${venue.name || 'the venue'}` : `Map of ${venue.name || 'the venue'}`}
          borderRadius = {0}
        />
        {
          origin && !routeSrc ?
            <Typography type = 'caption' style = {{ color: theme.text.secondary, padding: `0px ${padding}px` }}>No route to draw from {HelperLocation.getCityState(origin)}, showing the venue</Typography>
            : ''
        }
      </div>
    );
  };

  const getTripMiles = (travel: TeamTravel): string => {
    const trip = getTrip(travel);

    if (!trip || trip.miles === null) {
      return '-';
    }

    return trip.miles === 0 ? 'Home' : formatMiles(trip.miles);
  };

  const summary = getSummary();
  const maxMiles = Math.max(1, ...travels.flatMap((t) => t.legs.map((leg) => leg.miles || 0)));

  return (
    <div style = {style}>
      <Paper title = 'Travel' titleIcon = {<FlightIcon style = {{ color: theme.info.main, fontSize: 24 }} />} style = {{ padding, textAlign: 'left' }}>
        {summary ? <Typography type = 'body1'>{summary}</Typography> : ''}
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block' }}>Straight-line miles</Typography>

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
              <Typography type = 'body1' style = {{ fontWeight: 600 }}>{getName(t.team_id)}</Typography>
              <Typography type = 'h5'>{getTripMiles(t)}</Typography>
              <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 6 }}>{getOrigin(t)}</Typography>
              <Slab label = 'Rest' primary = {getRest(t)} />
              <Slab label = 'Time zone' primary = {getTimeZoneChange(t)} />
            </div>
          ))}
        </Columns>

        <Typography type = 'subtitle2' style = {{ marginTop: 16 }}>Recent travel, last {TRAVEL_WINDOW_DAYS} days</Typography>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block' }}>Miles into each game, dashed is this game</Typography>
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

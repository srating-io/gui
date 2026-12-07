'use client';

import React, { useMemo } from 'react';
import HelperGame from '@/components/helpers/Game';
import HelperLocation from '@/components/helpers/Location';
import HelperTeam from '@/components/helpers/Team';
import FlightIcon from '@esmalley/react-material-icons/Flight';
import {
  Columns, Paper, Slab, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { Game, General } from '@srating-io/types';
import SeasonMiles from './SeasonMiles';
import HeadToHead from './HeadToHead';
import RecentTravel from './RecentTravel';
import TeamSwatch, { getLegibleColor } from './TeamSwatch';
import TravelMap, { TravelRoute } from './Map/TravelMap';
import {
  getWindowLegs, TeamTravel, TravelLeg, TRAVEL_WINDOW_DAYS,
} from './legs';
import { getTravelStats } from './stats';

const padding = 16;

const TravelCard = (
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
      return farther === 0 ? null : `Both teams ${verb.replace(/s$/, '')} ${HelperLocation.formatMiles(farther)}`;
    }

    if (closer === 0) {
      return `${getName(first.team_id)} ${verb} ${HelperLocation.formatMiles(farther)} to get here`;
    }

    return `${getName(first.team_id)} ${verb} ${HelperLocation.formatMiles(farther - closer)} farther than ${getName(second.team_id)}`;
  };

  const colors = Game.getColors();
  const getColor = (team_id: string) => getLegibleColor(team_id === game.home_team_id ? colors.homeColor : colors.awayColor, theme.background.main, theme.mode === 'dark');

  // a trip worth a line: it covers some distance and we know where it starts
  const routes: TravelRoute[] = byMiles.flatMap((t) => {
    const trip = getTrip(t);
    const from = trip && trip.miles && trip.from_location_id ? locations[trip.from_location_id] : null;

    return from && trip && trip.miles ? [{
      team_id: t.team_id, name: getName(t.team_id), color: getColor(t.team_id), from, miles: trip.miles,
    }] : [];
  });

  const getTripMiles = (travel: TeamTravel): string => {
    const trip = getTrip(travel);

    if (!trip || trip.miles === null) {
      return '-';
    }

    return trip.miles === 0 ? 'Home' : HelperLocation.formatMiles(trip.miles);
  };

  const summary = getSummary();
  // legs cover the season; the strips below only draw the window
  const windowLegs = travels.map((t) => getWindowLegs(t.legs));
  const maxMiles = Math.max(1, ...windowLegs.flat().map((leg) => leg.miles || 0));

  // keyed on the data, so the time zone math and the season chart only redo when it changes
  const stats = useMemo(() => travels.map((t) => getTravelStats(t, locations)), [travels, locations]);

  const names = travels.map((t) => getName(t.team_id)).join('|');
  const travelColors = travels.map((t) => getColor(t.team_id)).join('|');

  const seasonSeries = useMemo(() => {
    const nameList = names.split('|');
    const colorList = travelColors.split('|');
    return travels.map((t, index) => ({ travel: t, name: nameList[index], color: colorList[index] }));
  }, [travels, names, travelColors]);

  const getSide = (team_id: string) => {
    const index = travels.findIndex((t) => t.team_id === team_id);
    return index === -1 ? null : { name: getName(team_id), color: getColor(team_id), stats: stats[index] };
  };

  const away = getSide(game.away_team_id);
  const home = getSide(game.home_team_id);

  return (
    <div style = {style}>
      <Paper title = 'Travel' titleIcon = {<FlightIcon style = {{ color: theme.info.main, fontSize: 24 }} />} style = {{ padding, textAlign: 'left' }}>
        {summary ? <Typography type = 'body1'>{summary}</Typography> : ''}
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block' }}>Straight-line miles</Typography>

        {venue ? <TravelMap venue = {venue} routes = {routes} padding = {padding} /> : ''}

        <Columns numberOfColumns = {2} breakPoint = {450} style = {{ marginTop: 12 }}>
          {travels.map((t) => (
            <div key = {t.team_id}>
              <div style = {{ display: 'flex', alignItems: 'center' }}>
                <TeamSwatch color = {getColor(t.team_id)} />
                <Typography type = 'body1' style = {{ fontWeight: 600 }}>{getName(t.team_id)}</Typography>
              </div>
              <Typography type = 'h5'>{getTripMiles(t)}</Typography>
              <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 6 }}>{getOrigin(t)}</Typography>
              <Slab label = 'Time zone' primary = {getTimeZoneChange(t)} />
            </div>
          ))}
        </Columns>

        <Typography type = 'subtitle2' style = {{ marginTop: 16 }}>Recent travel, last {TRAVEL_WINDOW_DAYS} days</Typography>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block' }}>Miles into each game, dashed is this game</Typography>
        {travels.map((t, index) => (
          <RecentTravel
            key = {t.team_id}
            name = {getName(t.team_id)}
            color = {getColor(t.team_id)}
            legs = {windowLegs[index]}
            maxMiles = {maxMiles}
            teams = {teams}
            locations = {locations}
          />
        ))}

        {away && home ? (
          <>
            <Typography type = 'subtitle2' style = {{ marginTop: 16 }}>Head to head</Typography>
            <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block' }}>The bar leans to the fresher team</Typography>
            <HeadToHead away = {away} home = {home} />
          </>
        ) : ''}

        <Typography type = 'subtitle2' style = {{ marginTop: 16 }}>Season miles</Typography>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block' }}>Running total, one step per trip</Typography>
        <SeasonMiles series = {seasonSeries} currentDate = {game.start_date} locations = {locations} />
      </Paper>
    </div>
  );
};

export default TravelCard;

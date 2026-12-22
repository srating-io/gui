'use client';

import React, { useMemo } from 'react';
import HelperLocation from '@/components/helpers/Location';
import HelperTeam from '@/components/helpers/Team';
import UpcomingTravel from '@/components/generic/Travel/UpcomingTravel';
import SeasonMiles from '@/components/generic/Travel/SeasonMiles';
import { getLegPlace } from '@/components/generic/Travel/TravelStrip';
import { getScheduleTravelRows } from '@/components/generic/Travel/stats';
import { isUpcoming, TravelLeg } from '@/components/generic/Travel/legs';
import {
  IconButton, Paper, Table, Tbody, Td, Thead, Tooltip, Tr, Typography, useTheme,
} from '@esmalley/react-material-ui';
import ContentPasteSearchIcon from '@esmalley/react-material-icons/ContentPasteSearch';
import { Dates, Objector } from '@esmalley/ts-utils';
import type { ScheduleTravel } from './Client';
import { Team } from '@srating-io/types';
import QuadTag from '@/components/generic/QuadTag';

const padding = 16;

/**
 * The schedule's travel tab: what is coming, the season so far, and every trip in order, the
 * inferred trips home included so the miles add up.
 */
const Travel = (
  {
    travel,
    color,
    final_game_ids,
    game_id_x_site,
    onGameClick,
    onScoutClick,
    resumeGames,
  }:
  {
    travel: ScheduleTravel | null;
    color: string;
    final_game_ids: Set<string>;
    /** From the schedule, since a home game played off campus is not at the home venue. */
    game_id_x_site: {[game_id: string]: 'home' | 'away' | 'neutral'};
    onGameClick: (game_id: string) => void;
    /** Only where a scouting report exists; null hides the column. */
    onScoutClick: ((game_id: string) => void) | null;
    /** sRating quadrants by game, college basketball only. */
    resumeGames: {[game_id: string]: Team.ResumeGame} | null;
  },
) => {
  const theme = useTheme();

  const rows = useMemo(() => (travel ? getScheduleTravelRows(travel.travel, travel.locations) : {}), [travel]);

  const series = useMemo(() => {
    if (!travel) {
      return [];
    }
    const team = travel.teams[travel.travel.team_id];
    return [{ travel: travel.travel, name: team ? new HelperTeam({ team }).getNameShort() : 'Team', color }];
  }, [travel, color]);

  if (!travel || !travel.travel.legs.length) {
    return (
      <Paper style = {{ padding, textAlign: 'left' }}>
        <Typography type = 'body1'>No travel for this season yet.</Typography>
      </Paper>
    );
  }

  const { locations, teams } = travel;
  const hasUpcoming = travel.travel.legs.some((leg) => !leg.is_return && isUpcoming(leg, final_game_ids));

  const getOpponent = (team_id: string | null) => {
    const team = team_id ? teams[team_id] : null;
    return team ? new HelperTeam({ team }).getName() : 'Unknown';
  };

  const getMatchup = (leg: TravelLeg) => {
    if (leg.is_return) {
      return 'Trip home';
    }

    const opponent = getOpponent(leg.opponent_team_id);

    const site = game_id_x_site[leg.game_id] || (leg.at_home ? 'home' : 'away');

    if (site === 'neutral') {
      return `vs ${opponent} (N)`;
    }

    return `${site === 'home' ? 'vs' : '@'} ${opponent}`;
  };

  const headStyle: React.CSSProperties = {
    padding: '4px 6px',
    whiteSpace: 'nowrap',
    backgroundColor: theme.mode === 'light' ? theme.grey[200] : theme.grey[900],
  };

  const cellStyle: React.CSSProperties = { padding: '6px', whiteSpace: 'nowrap' };

  // same hover as the schedule's table view
  const clickableStyle = {
    '&:hover td': {
      backgroundColor: theme.mode === 'light' ? theme.info.light : theme.info.dark,
    },
    '&:hover': {
      cursor: 'pointer',
    },
  };

  return (
    <div>
      {hasUpcoming ? (
        <UpcomingTravel
          color = {color}
          travel = {travel.travel}
          teams = {teams}
          locations = {locations}
          final_game_ids = {final_game_ids}
          style = {{ marginBottom: 16 }}
        />
      ) : ''}

      <Paper title = 'Season miles' style = {{ padding, marginBottom: 16, textAlign: 'left' }}>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block' }}>Running total so far, one step per trip</Typography>
        <SeasonMiles series = {series} currentDate = {travel.reference_date} locations = {locations} />
      </Paper>

      <div style = {{ textAlign: 'left', overflowX: 'auto' }}>
        <Typography type = 'h6'>Trip log</Typography>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 8 }}>
          Every trip in order. A trip home is assumed after a road game followed by more than two days off
        </Typography>
        <Table>
          <Thead>
            <Tr>
              {['Date', 'Opponent', 'Venue', 'From', 'Miles', 'Rest', 'TZ', ...(onScoutClick ? [''] : [])].map((label) => <Td key = {label} style = {headStyle}>{label}</Td>)}
            </Tr>
          </Thead>
          <Tbody>
            {travel.travel.legs.map((leg, index) => {
              const row = rows[leg.game_id];
              const upcoming = isUpcoming(leg, final_game_ids);
              const rest = row ? row.rest_days : null;
              const zone = row ? row.zone_change : null;
              const muted = leg.is_return ? theme.text.secondary : undefined;
              let tdColor = index % 2 === 0 ? theme.grey[800] : theme.grey[900];

              if (theme.mode === 'light') {
                tdColor = index % 2 === 0 ? theme.grey[200] : theme.grey[300];
              }

              let zoneText = '-';
              if (zone === 0) {
                zoneText = '0';
              } else if (zone !== null) {
                zoneText = `${zone > 0 ? '+' : ''}${zone}`;
              }

              return (
                <Tr
                  key = {leg.game_id}
                  style = {Objector.extender({}, leg.is_return ? {} : clickableStyle, { backgroundColor: tdColor, color: muted, fontStyle: upcoming ? 'italic' : undefined })}
                  onClick = {leg.is_return ? undefined : () => onGameClick(leg.game_id)}
                >
                  <Td style = {cellStyle}>{Dates.format(leg.start_date, 'M j')}</Td>
                  <Td style = {cellStyle}>
                    {getMatchup(leg)}
                    {resumeGames && !leg.is_return ? <QuadTag game = {resumeGames[leg.game_id]} style = {{ marginLeft: 6 }} /> : ''}
                  </Td>
                  <Td style = {cellStyle}>{leg.location_id ? getLegPlace(leg.location_id, locations) : 'Not announced'}</Td>
                  <Td style = {cellStyle}>{leg.from_location_id ? getLegPlace(leg.from_location_id, locations) : '-'}</Td>
                  <Td style = {cellStyle}>{leg.miles === null ? '-' : HelperLocation.formatMiles(leg.miles)}</Td>
                  <Td style = {{ ...cellStyle, color: rest !== null && rest <= 1 ? theme.warning.main : undefined }}>{rest === null ? '-' : `${rest}d`}</Td>
                  <Td style = {cellStyle}>{zoneText}</Td>
                  {onScoutClick ? (
                    <Td style = {{ ...cellStyle, padding: '0px 6px' }}>
                      {upcoming && !leg.is_return ? (
                        <Tooltip text = 'Scouting report' position = 'top'>
                          <IconButton
                            value = 'scout'
                            onClick = {(e) => { e.stopPropagation(); onScoutClick(leg.game_id); }}
                            icon = {<ContentPasteSearchIcon style = {{ fontSize: 20 }} color = 'primary' />}
                          />
                        </Tooltip>
                      ) : ''}
                    </Td>
                  ) : ''}
                </Tr>
              );
            })}
          </Tbody>
        </Table>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginTop: 8 }}>Italic rows are still to come</Typography>
      </div>
    </div>
  );
};

export default Travel;

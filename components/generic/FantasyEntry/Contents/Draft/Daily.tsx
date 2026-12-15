'use client';

import React, { useState } from 'react';
import { useAppSelector } from '@/redux/hooks';
import Blank from '@/components/generic/Blank';
import Url from '@/components/helpers/Url';
import Organization from '@/components/helpers/Organization';
import { getDailyPoints, isReleased, DailyPoints, DailyPlayerLine } from '@/components/helpers/FantasyScoring';
import { useNavigation } from '@/components/hooks/useNavigation';
import { Button, Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { Dates } from '@esmalley/ts-utils';


const DAYS_SHOWN = 7;

const ROTO_LABELS: { [key in keyof DailyPoints['roto']]: string } = {
  points: 'PTS',
  total_rebounds: 'REB',
  assists: 'AST',
  steals: 'STL',
  blocks: 'BLK',
  three_point_field_goal: '3PM',
  turnovers: 'TO',
};


/**
 * Points by day: what each player earned for this entry on each date, counting only the games he
 * was on the roster for. The days add up to the standings total, which is a running sum of them.
 */
const Daily = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const [shown, setShown] = useState(DAYS_SHOWN);

  const fantasy_entry = useAppSelector((state) => state.fantasyEntryReducer.fantasy_entry);
  const fantasy_group = useAppSelector((state) => state.fantasyEntryReducer.fantasy_group);
  const fantasy_entry_players = useAppSelector((state) => state.fantasyEntryReducer.fantasy_entry_players);
  const player_team_seasons = useAppSelector((state) => state.fantasyEntryReducer.player_team_seasons);
  const players = useAppSelector((state) => state.fantasyEntryReducer.players);
  const games = useAppSelector((state) => state.fantasyEntryReducer.games);
  const player_boxscores = useAppSelector((state) => state.fantasyEntryReducer.player_boxscores);
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);

  const path = Organization.getPath({ organizations, organization_id: fantasy_group.organization_id });

  const days = getDailyPoints({
    fantasy_entry,
    fantasy_group,
    fantasy_entry_players,
    player_team_seasons,
    games,
    player_boxscores,
  });

  if (!days.length) {
    return <Blank text = 'No points scored yet. Each day your players play, their points land here.' />;
  }

  const best = days.reduce((max, day) => (day.total !== null && day.total > max ? day.total : max), -Infinity);

  const handlePlayer = (e: React.MouseEvent, player_id: string) => {
    e.preventDefault();
    navigation.player(Url.player({ sport: path, slug: player_id }));
  };

  const getStatLine = (line: DailyPlayerLine): string => {
    const { boxscore } = line;
    const parts = [
      `${boxscore.points || 0} pts`,
      `${boxscore.total_rebounds || 0} reb`,
      `${boxscore.assists || 0} ast`,
    ];

    if (+(boxscore.steals || 0)) {
      parts.push(`${boxscore.steals} stl`);
    }

    if (+(boxscore.blocks || 0)) {
      parts.push(`${boxscore.blocks} blk`);
    }

    if (+(boxscore.turnovers || 0)) {
      parts.push(`${boxscore.turnovers} to`);
    }

    return parts.join(' · ');
  };

  const getLine = (line: DailyPlayerLine) => {
    const player = players[line.player_id];
    const name = player ? `${player.first_name ? `${player.first_name.charAt(0)}. ` : ''}${player.last_name}` : 'Unknown player';
    const fantasy_entry_player = fantasy_entry_players[line.fantasy_entry_player_id];
    const former = fantasy_entry_player && isReleased(fantasy_entry_player);
    const live = games[line.game_id] && games[line.game_id].status === 'live';

    return (
      <div key = {`${line.fantasy_entry_player_id}-${line.game_id}`} style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0px' }}>
        <div style = {{ minWidth: 0, overflow: 'hidden' }}>
          <Typography type = 'body2' style = {{ lineHeight: 'initial' }}>
            <a style = {{ cursor: 'pointer', color: theme.link.primary }} href = {Url.player({ sport: path, slug: line.player_id })} onClick = {(e) => handlePlayer(e, line.player_id)}>{name}</a>
            {former ? <span style = {{ color: theme.text.secondary }}> (former)</span> : null}
            {live ? <span style = {{ color: theme.error.main }}> live</span> : null}
          </Typography>
          <Typography type = 'caption' style = {{ color: theme.text.secondary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {getStatLine(line)}
          </Typography>
        </div>
        {line.score !== null ? (
          <Typography type = 'body2' style = {{ flexShrink: 0, marginLeft: 10 }}>{line.score}</Typography>
        ) : null}
      </div>
    );
  };

  const getDay = (day: DailyPoints) => {
    const isBest = day.total !== null && day.total === best && days.length > 1;

    return (
      <Paper key = {day.date} elevation = {2} style = {{ padding: '8px 12px', marginBottom: 10 }}>
        <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: `1px solid ${theme.grey[300]}`, paddingBottom: 4, marginBottom: 4 }}>
          <Typography type = 'subtitle1' style = {{ lineHeight: 'initial' }}>{Dates.format(`${day.date} 12:00:00`, 'D, M j')}</Typography>
          {day.total !== null ? (
            <Typography type = 'subtitle1' style = {{ lineHeight: 'initial', color: isBest ? theme.success.main : undefined }}>
              {`${day.total} pts`}{isBest ? ' · best day' : ''}
            </Typography>
          ) : (
            <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
              {(Object.keys(ROTO_LABELS) as (keyof DailyPoints['roto'])[]).map((key) => `${ROTO_LABELS[key]} ${day.roto[key]}`).join(' · ')}
            </Typography>
          )}
        </div>
        {day.lines.map(getLine)}
      </Paper>
    );
  };

  return (
    <div style = {{ padding: 5 }}>
      {days.slice(0, shown).map(getDay)}
      {shown < days.length ? (
        <Button title = 'Show earlier days' value = 'earlier' ink onClick = {() => setShown(shown + DAYS_SHOWN)} containerStyle = {{ textAlign: 'center' }} />
      ) : null}
    </div>
  );
};

export default Daily;

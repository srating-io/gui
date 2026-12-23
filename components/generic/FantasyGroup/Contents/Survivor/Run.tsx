'use client';

import { useEffect, useState } from 'react';
import { LinearProgress, Paper, Tile, Typography, useTheme } from '@esmalley/react-material-ui';
import { Fantasy, General } from '@srating-io/types';
import { useClientAPI } from '@/components/clientAPI';
import { useAppSelector } from '@/redux/hooks';
import { getSlateLabel } from '@/components/helpers/FantasySlate';

/** How one settled selection went, in a word. `correct` is null until the round settles. */
const describeOutcome = (row: Fantasy.FantasySelection): string => {
  if (+row.resolved !== 1) {
    return 'waiting';
  }

  // its game is never going to be played, so the round cost nothing either way
  if (+row.voided === 1) {
    return 'game called off';
  }

  if (+(row.correct ?? 0) === 1) {
    return 'through';
  }

  return +row.revived === 1 ? 'lost, second chance used' : 'out';
};

/**
 * One entry's run: what it chose each round and how that went. loadEntry withholds a rival's team on
 * the round still open, so that one is left out here.
 */
const Run = ({ fantasy_entry, title = 'This run' }: { fantasy_entry: Fantasy.FantasyEntry; title?: string }) => {
  const theme = useTheme();

  const { fantasy_entry_id } = fantasy_entry;

  // a new object whenever a round is broadcast, which is when there is something new to read
  const live_fantasy_slates = useAppSelector((state) => state.fantasyGroupReducer.fantasy_slates);
  const session_id = useAppSelector((state) => state.userReducer.session_id);

  const [data, setData] = useState<{
    fantasy_selections: Fantasy.FantasySelections;
    fantasy_slates: Fantasy.FantasySlates;
    teams: General.Teams;
    used_team_ids: string[];
  } | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let current = true;

    useClientAPI({
      class: 'fantasy_selection',
      function: 'loadEntry',
      arguments: { fantasy_entry_id },
    }).then((result) => {
      if (!current) {
        return;
      }

      setLoaded(true);

      if (!result || result.error) {
        return;
      }

      setData(result);
    }).catch(() => {
      if (current) {
        setLoaded(true);
      }
    });

    return () => {
      current = false;
    };
  }, [fantasy_entry_id, live_fantasy_slates, session_id]);

  if (!loaded) {
    return <LinearProgress color = {theme.secondary.main} containerStyle={{ width: '50%', margin: 'auto' }} />;
  }

  // An api older than this gui returns the selections without the slates or the teams they refer
  // to, and indexing those threw before anything rendered. The two are deployed separately, so a
  // missing key degrades the copy below rather than taking the whole page down.
  const fantasy_slates = (data && data.fantasy_slates) || {};
  const teams = (data && data.teams) || {};

  // In the order they were played. The api returns them keyed by id, which is no order at all.
  const selections = data
    ? Object.values(data.fantasy_selections || {}).filter((row) => row.team_id).sort((a, b) => {
      const first = fantasy_slates[a.fantasy_slate_id];
      const second = fantasy_slates[b.fantasy_slate_id];

      return (first ? +first.ordinal : 0) - (second ? +second.ordinal : 0);
    })
    : [];

  // correct is null until the round settles, so it cannot be coerced without a default
  const survived = selections.filter((row) => +(row.correct ?? 0) === 1).length;
  const rounds = `${survived} ${survived === 1 ? 'round' : 'rounds'}`;

  return (
    <div>
      <Typography type = 'h6'>{title}</Typography>
      <Paper style = {{ padding: 16 }}>
        {
          +fantasy_entry.eliminated === 1
            ? <Typography type = 'body1'>Out after {rounds}.</Typography>
            : <Typography type = 'body1'>Still alive after {rounds}.</Typography>
        }
        {
          selections.length
            ? selections.map((row) => {
              const outcome = describeOutcome(row);
              const team = row.team_id ? teams[row.team_id] : null;
              const fantasy_slate = fantasy_slates[row.fantasy_slate_id] || null;

              const primary = [
                fantasy_slate ? getSlateLabel(fantasy_slate) : null,
                team ? team.name : 'Chosen',
              ].filter((value) => !!value).join(' · ');

              const detail = [
                outcome,
                +row.auto === 1 ? 'chosen automatically' : '',
                row.win_probability !== null && row.win_probability !== undefined ? `${Math.round(+row.win_probability * 100)}% projected` : '',
              ].filter((value) => !!value).join(' · ');

              return (
                <Tile
                  key = {row.fantasy_selection_id}
                  primary = {primary}
                  secondary = {detail}
                />
              );
            })
            : <Typography type = 'body1' style = {{ color: theme.text.secondary, fontStyle: 'italic' }}>No picks to show yet.</Typography>
        }
      </Paper>
    </div>
  );
};

export default Run;

'use client';

import { LinearProgress, Paper, Tile, Typography, useTheme } from '@esmalley/react-material-ui';
import { Fantasy } from '@srating-io/types';
import { getSlateLabel } from '@/components/helpers/FantasySlate';
import { RunData } from './useRuns';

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
const Run = (
  { fantasy_entry, data, title = 'This run' }:
  { fantasy_entry: Fantasy.FantasyEntry; data: RunData | null | undefined; title?: string },
) => {
  const theme = useTheme();

  if (data === undefined) {
    return <LinearProgress color = {theme.secondary.main} containerStyle={{ width: '50%', margin: 'auto' }} />;
  }

  if (!data) {
    return <Typography type = 'body1' style = {{ color: theme.text.secondary }}>Could not load the picks for {fantasy_entry.name}.</Typography>;
  }

  const { fantasy_slates, teams } = data;

  // In the order they were played. The api returns them keyed by id, which is no order at all.
  const selections = Object.values(data.fantasy_selections).filter((row) => row.team_id).sort((a, b) => {
    const first = fantasy_slates[a.fantasy_slate_id];
    const second = fantasy_slates[b.fantasy_slate_id];

    return (first ? +first.ordinal : 0) - (second ? +second.ordinal : 0);
  });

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

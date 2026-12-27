'use client';

import { useMemo } from 'react';
import { Dates } from '@esmalley/ts-utils';
import { Typography, useTheme } from '@esmalley/react-material-ui';
import { useBracket } from './context';

/** The date range each round is actually played over, taken from the games the slots point at. */
const useRoundDates = (): Record<number, string> => {
  const { fantasy_bracket_slots, games } = useBracket();

  return useMemo(() => {
    const round_x_range: Record<number, {min: number, max: number}> = {};

    for (const fantasy_bracket_slot_id in fantasy_bracket_slots) {
      const slot = fantasy_bracket_slots[fantasy_bracket_slot_id];
      const game = slot.game_id ? games[slot.game_id] : null;

      if (!game || !game.start_date) {
        continue;
      }

      const time = Dates.parse(game.start_date, true).getTime();

      if (!(slot.round in round_x_range)) {
        round_x_range[slot.round] = { min: time, max: time };
        continue;
      }

      round_x_range[slot.round].min = Math.min(round_x_range[slot.round].min, time);
      round_x_range[slot.round].max = Math.max(round_x_range[slot.round].max, time);
    }

    const labels: Record<number, string> = {};

    for (const round in round_x_range) {
      const start = Dates.format(new Date(round_x_range[round].min), 'n/j');
      const end = Dates.format(new Date(round_x_range[round].max), 'n/j');

      labels[round] = start === end ? start : `${start}-${end.split('/').pop()}`;
    }

    return labels;
  }, [fantasy_bracket_slots, games]);
};

const RoundItem = ({ round }: { round: { name: string; date: string }; }) => {
  const theme = useTheme();

  return (
    <div style={{ textAlign: 'center', minWidth: '50px' }}>
      <Typography type = 'caption' style = {{ fontWeight: 'bold' }}>{round.name}</Typography>
      <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{round.date}</Typography>
    </div>
  );
};

const RoundBanner = () => {
  const round_x_date = useRoundDates();

  // Left side sequence. The dates come from the scheduled games, because they were literal strings
  // from a past tournament before, without even a year on them.
  const leftRounds = [
    { name: 'Round 1', label: 'R64', date: round_x_date[1] || '' },
    { name: 'Round 2', label: 'R32', date: round_x_date[2] || '' },
    { name: 'Sweet 16', label: 'S16', date: round_x_date[3] || '' },
    { name: 'Elite 8', label: 'E8', date: round_x_date[4] || '' },
    { name: 'Final Four', label: 'F4', date: round_x_date[5] || '' },
  ];

  // The center point
  const champion = { name: 'Championship', date: round_x_date[6] || '' };

  // Reverse the left side for the right side
  const rightRounds = [...leftRounds].reverse();

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '10px 5px',
      marginBottom: '15px',
      width: '100%',
    }}>
      {/* Left side: R64 -> F4 */}
      <div style={{ display: 'flex', flex: 1, justifyContent: 'space-around' }}>
        {leftRounds.map((r, i) => <RoundItem key={`left-${i}`} round={r} />)}
      </div>

      {/* Center: Champion */}
      <div style={{
        flex: 0.5,
        padding: '0 20px',
        borderLeft: '1px solid #ddd',
        borderRight: '1px solid #ddd',
      }}>
        <RoundItem round={champion} />
      </div>

      {/* Right side: F4 -> R64 */}
      <div style={{ display: 'flex', flex: 1, justifyContent: 'space-around' }}>
        {rightRounds.map((r, i) => <RoundItem key={`right-${i}`} round={r} />)}
      </div>
    </div>
  );
};

export default RoundBanner;

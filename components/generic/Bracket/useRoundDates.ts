import { useMemo } from 'react';
import { Dates } from '@esmalley/ts-utils';
import { useBracket } from './context';

/** The dates each round is played over, "3/19-20", taken from the games the slots point at. */
const useRoundDates = (): { [round: number]: string } => {
  const { fantasy_bracket_slots, games } = useBracket();

  return useMemo(() => {
    const round_x_days: { [round: number]: string[] } = {};

    for (const { round, game_id } of Object.values(fantasy_bracket_slots)) {
      const day = game_id && games[game_id]?.start_date;

      if (day) {
        (round_x_days[round] ||= []).push(day);
      }
    }

    // a bare day, so read as utc: in local time it lands on the day before
    const format = (day: string) => Dates.format(Dates.parse(day, true), 'n/j', true);
    const labels: { [round: number]: string } = {};

    for (const round in round_x_days) {
      const days = round_x_days[round].sort();
      const start = format(days[0]);
      const end = format(days[days.length - 1]);

      labels[round] = start === end ? start : `${start}-${end.split('/').pop()}`;
    }

    return labels;
  }, [fantasy_bracket_slots, games]);
};

export default useRoundDates;

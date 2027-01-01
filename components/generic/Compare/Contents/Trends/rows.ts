import { Dates } from '@esmalley/ts-utils';

export type TrendRow = {
  date_of_rank: string;
  date_friendly: string;
  [key: string]: unknown;
};

/** One row per date, in order, with each side's columns under `home_`, `away_` and `league_`. */
export const getTrendRows = (
  { statistic_rankings, league_statistic_rankings, home_team_id }:
  { statistic_rankings: object; league_statistic_rankings?: object; home_team_id: string | null; },
): TrendRow[] => {
  const date_of_rank_x_row: {[date_of_rank: string]: TrendRow} = {};

  const add = (row, prefix: string) => {
    if (!(row.date_of_rank in date_of_rank_x_row)) {
      date_of_rank_x_row[row.date_of_rank] = {
        date_of_rank: row.date_of_rank,
        date_friendly: Dates.format(row.date_of_rank, 'M jS'),
      };
    }

    const data = date_of_rank_x_row[row.date_of_rank];

    for (const key in row) {
      data[`${prefix}_${key}`] = row[key];
    }
  };

  // preseason rows are left out of both, so a line does not start at 0
  for (const row of Object.values(statistic_rankings || {})) {
    if (row.games) {
      add(row, row.team_id === home_team_id ? 'home' : 'away');
    }
  }

  // a team yet to play counts as 0 in the league's average, which drags it down in the opening days
  for (const row of Object.values(league_statistic_rankings || {})) {
    if (row.wins + row.losses >= 1) {
      add(row, 'league');
    }
  }

  return Object.values(date_of_rank_x_row).sort((a, b) => (a.date_of_rank > b.date_of_rank ? 1 : -1));
};

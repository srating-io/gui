import type { BracketCandidate, BracketGame, Record } from './types';
import type { BracketSeason, ConferenceTournament } from './seasons';
import { getWinner } from './resume';

const percentage = ({ wins, losses }: Record) => (wins + losses ? wins / (wins + losses) : 0);

/**
 * Best conference record first, ties to the better ranked team. Conferences break ties their own
 * way (head to head and so on), so a tie near the top can differ from the official order.
 */
const sortStandings = (candidates: BracketCandidate[], records: { [team_id: string]: Record }) => [...candidates].sort((a, b) => (
  percentage(records[b.team_id]) - percentage(records[a.team_id]) ||
  a.rank - b.rank
));

/**
 * The team holding a conference's automatic bid today.
 */
const getHolder = (
  { standings, games, tournament, barred, date }:
  { standings: BracketCandidate[]; games: BracketGame[]; tournament: ConferenceTournament | undefined; barred: Set<string>; date: string; },
): string | null => {
  const leader = standings.find((row) => !barred.has(row.team_id))?.team_id || null;

  if (!tournament || tournament.no_tournament || !tournament.start || date < tournament.start) {
    return leader;
  }

  const played = games
    .filter((game) => game.start_date >= tournament.start! && getWinner(game))
    .sort((a, b) => a.start_timestamp - b.start_timestamp);

  const losers = new Set(played.map((game) => (getWinner(game) === game.home_team_id ? game.away_team_id : game.home_team_id)));
  const last = played[played.length - 1];

  // the championship is the last game played, on or after its date
  if (tournament.final && last && last.start_date >= tournament.final) {
    const champion = getWinner(last)!;

    if (!barred.has(champion)) {
      return champion;
    }

    const runner_up = champion === last.home_team_id ? last.away_team_id : last.home_team_id;

    return tournament.barred_champion === 'regular_season' || barred.has(runner_up) ? leader : runner_up;
  }

  // under way: the best placed team that has not been knocked out
  return standings.find((row) => !barred.has(row.team_id) && !losers.has(row.team_id))?.team_id || leader;
};

/**
 * Each conference's automatic bid, and the conference records behind it.
 *
 * Standings are counted here from the games two members played before their tournament. The game
 * row's own is_conf_game is also set on tournament games played on campus.
 */
export const getAutoBids = (
  { candidates, games, season, date }:
  { candidates: BracketCandidate[]; games: BracketGame[]; season: BracketSeason; date: string; },
): { conference_id_x_team_id: { [conference_id: string]: string }; records: { [team_id: string]: Record } } => {
  const team_id_x_conference_id: { [team_id: string]: string } = {};
  const conference_id_x_candidates: { [conference_id: string]: BracketCandidate[] } = {};
  const conference_id_x_games: { [conference_id: string]: BracketGame[] } = {};
  const records: { [team_id: string]: Record } = {};

  for (const candidate of candidates) {
    records[candidate.team_id] = { wins: 0, losses: 0 };

    if (candidate.conference_id) {
      team_id_x_conference_id[candidate.team_id] = candidate.conference_id;
      (conference_id_x_candidates[candidate.conference_id] ||= []).push(candidate);
    }
  }

  for (const game of games) {
    const conference_id = team_id_x_conference_id[game.home_team_id];

    if (!conference_id || conference_id !== team_id_x_conference_id[game.away_team_id]) {
      continue;
    }

    (conference_id_x_games[conference_id] ||= []).push(game);

    const winner = getWinner(game);
    const start = season.tournaments[conference_id]?.start;

    // a november meeting at a neutral site is an ordinary non conference game between two members
    const early = +game.neutral_site === 1 && !game.start_date.startsWith(`${season.season}-`);

    if (!winner || early || (start && game.start_date >= start)) {
      continue;
    }

    records[winner].wins += 1;
    records[winner === game.home_team_id ? game.away_team_id : game.home_team_id].losses += 1;
  }

  const barred = new Set(season.barred_team_ids);
  const conference_id_x_team_id: { [conference_id: string]: string } = {};

  for (const conference_id in conference_id_x_candidates) {
    const team_id = getHolder({
      standings: sortStandings(conference_id_x_candidates[conference_id], records),
      games: conference_id_x_games[conference_id] || [],
      tournament: season.tournaments[conference_id],
      barred,
      date,
    });

    if (team_id) {
      conference_id_x_team_id[conference_id] = team_id;
    }
  }

  return { conference_id_x_team_id, records };
};

import { Fantasy, General } from '@srating-io/types';
import HelperGame from '@/components/helpers/Game';
import HelperTeam from '@/components/helpers/Team';
import { getRowKey } from '../Survivor/rows';

export type PickResult = 'waiting' | 'live' | 'won' | 'lost' | 'voided';

export type PickEntry = {
  fantasy_entry: Fantasy.FantasyEntry;
  fantasy_selection: Fantasy.FantasySelection;
};

/** Everyone who took one team in one game. */
export type TeamPicks = {
  key: string;
  teamName: string;
  opponentName: string;
  game: General.Game | null;
  result: PickResult;
  /** the picked team's first, to read the same way as the names. '' until the game starts, or if it was called off */
  score: string;
  picks: PickEntry[];
};

export type SlatePicks = {
  teams: TeamPicks[];
  /** entries still in the league going into this round */
  playing: number;
  /** the ones of those without a pick */
  missing: Fantasy.FantasyEntry[];
};

const getResult = (row: Fantasy.FantasySelection, game: General.Game | null): PickResult => {
  if (+row.voided === 1) {
    return 'voided';
  }

  // correct is null until the game settles, and +null is 0
  if (+row.resolved === 1 && row.correct !== null) {
    return +row.correct === 1 ? 'won' : 'lost';
  }

  if (!game) {
    return 'waiting';
  }

  const Game = new HelperGame({ game });

  // a pick settles a little after its game does, and the score already says which way
  if (Game.isFinal() && game.home_score !== null && game.away_score !== null && +game.home_score !== +game.away_score) {
    return Game.won(row.team_id === game.home_team_id ? 'home' : 'away') ? 'won' : 'lost';
  }

  return Game.isInProgress() ? 'live' : 'waiting';
};

const getScore = (row: Fantasy.FantasySelection, game: General.Game | null): string => {
  if (+row.voided === 1 || !game || game.home_score === null || game.away_score === null) {
    return '';
  }

  const Game = new HelperGame({ game });

  if (!Game.isInProgress() && !Game.isFinal()) {
    return '';
  }

  return row.team_id === game.home_team_id ? `${game.home_score}-${game.away_score}` : `${game.away_score}-${game.home_score}`;
};

/** The rounds there is something to say about, in order: every closed one, then the one taking picks. */
export const getPickableSlates = (fantasy_slates: Fantasy.FantasySlates): Fantasy.FantasySlate[] => {
  const ordered = Object.values(fantasy_slates).sort((a, b) => +a.ordinal - +b.ordinal);
  const open = ordered.find((row) => +row.locked === 0);

  return ordered.filter((row) => +row.locked === 1 || row === open);
};

/** A round's picks by team, most picked first. */
export const buildSlatePicks = (
  {
    fantasy_slate,
    fantasy_slates,
    fantasy_entrys,
    fantasy_selections,
    games,
    teams,
  }:
  {
    fantasy_slate: Fantasy.FantasySlate;
    fantasy_slates: Fantasy.FantasySlates;
    fantasy_entrys: Fantasy.FantasyEntrys;
    fantasy_selections: Fantasy.FantasySelections;
    games: General.Games;
    teams: General.Teams;
  },
): SlatePicks => {
  const nameOf = (team_id: string | null) => (team_id && teams[team_id] ? new HelperTeam({ team: teams[team_id] }).getName() : 'Unknown');
  const byName = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

  const grouped: {[key: string]: TeamPicks} = {};
  const picked = new Set<string>();

  for (const row of Object.values(fantasy_selections)) {
    const fantasy_entry = fantasy_entrys[row.fantasy_entry_id];

    // its entry has left the league
    if (!fantasy_entry) {
      continue;
    }

    if (!row.team_id) {
      // a rival's withheld pick has its game blanked too, a cleared one keeps it
      if (!row.game_id) {
        picked.add(row.fantasy_entry_id);
      }
      continue;
    }

    const key = getRowKey(row.game_id, row.team_id);
    const game = games[row.game_id] || null;

    if (!(key in grouped)) {
      grouped[key] = {
        key,
        teamName: nameOf(row.team_id),
        opponentName: nameOf(row.opponent_team_id),
        game,
        result: getResult(row, game),
        score: getScore(row, game),
        picks: [],
      };
    }

    picked.add(row.fantasy_entry_id);
    grouped[key].picks.push({ fantasy_entry, fantasy_selection: row });
  }

  const playing = Object.values(fantasy_entrys).filter((row) => {
    const out = row.eliminated_fantasy_slate_id ? fantasy_slates[row.eliminated_fantasy_slate_id] : null;

    return !out || +out.ordinal >= +fantasy_slate.ordinal;
  });

  for (const key in grouped) {
    grouped[key].picks.sort((a, b) => byName(a.fantasy_entry.name, b.fantasy_entry.name));
  }

  return {
    teams: Object.values(grouped).sort((a, b) => b.picks.length - a.picks.length || byName(a.teamName, b.teamName)),
    playing: playing.length,
    missing: playing.filter((row) => !picked.has(row.fantasy_entry_id)).sort((a, b) => byName(a.name, b.name)),
  };
};

import { useAppSelector } from '@/redux/hooks';
import { Game } from '@srating-io/types';

type RankRow = { [column: string]: number | null } | null | undefined;

const rankLimits: { [gamesFilter: string]: number } = {
  top_25: 25,
  top_50: 50,
};

/**
 * The conference, status and top 25 / 50 filters, shared so the scores and projections pages list the same games.
 */
const useGamesFilter = () => {
  const conferences = useAppSelector((state) => state.displayReducer.conferences);
  const statuses = useAppSelector((state) => state.displayReducer.statuses);
  const gamesFilter = useAppSelector((state) => state.displayReducer.gamesFilter);
  const displayRank = useAppSelector((state) => state.displayReducer.rank);
  const favorite_team_ids = useAppSelector((state) => state.favoriteReducer.team_ids);
  const favorite_game_ids = useAppSelector((state) => state.favoriteReducer.game_ids);
  const skip_sort_game_ids = useAppSelector((state) => state.favoriteReducer.skip_sort_game_ids);

  const rankLimit = rankLimits[gamesFilter] ?? null;

  /**
   * Does a game pass the filters? The caller hands over each team's ranks, so the filter goes by the ones its tiles show.
   */
  const isShown = (game: Game.getGamesResults[string], awayRanks: RankRow, homeRanks: RankRow): boolean => {
    const { game_id, away_team_id, home_team_id, teams } = game;

    // a team is TBA
    if (!teams || !teams[away_team_id] || !teams[home_team_id]) {
      return false;
    }

    if (
      conferences.length &&
      !conferences.includes(teams[away_team_id].conference_id || '') &&
      !conferences.includes(teams[home_team_id].conference_id || '')
    ) {
      return false;
    }

    if (!statuses.includes(game.status)) {
      return false;
    }

    if (rankLimit === null) {
      return true;
    }

    const getRank = (ranks: RankRow) => ranks?.[displayRank] ?? Infinity;

    // a favorite team or a pinned game stays, whatever the rank
    return (
      getRank(awayRanks) <= rankLimit ||
      getRank(homeRanks) <= rankLimit ||
      favorite_team_ids.includes(away_team_id) ||
      favorite_team_ids.includes(home_team_id) ||
      (favorite_game_ids.includes(game_id) && !skip_sort_game_ids.includes(game_id))
    );
  };

  return { isShown, needsRanks: rankLimit !== null };
};

export default useGamesFilter;

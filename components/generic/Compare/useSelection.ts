'use client';

import { useAppSelector } from '@/redux/hooks';
import { General, Team } from '@srating-io/types';

export type CompareSelection = {
  home_team_id: string | null;
  away_team_id: string | null;
  season: number;
  neutral_site: boolean;
  teams: {[team_id: string]: Team.loadTeamResults};
  team_id_x_coach: {[team_id: string]: General.Coach};
  team_id_x_coach_rank: {[team_id: string]: number};
  team_id_x_conference_rank: {[team_id: string]: number};
};

/** What is being compared: the store once ReduxWrapper has seeded it, `initial` before that. */
const useSelection = (initial: CompareSelection): CompareSelection => {
  const home_team_id = useAppSelector((state) => state.compareReducer.home_team_id);
  const away_team_id = useAppSelector((state) => state.compareReducer.away_team_id);
  const season = useAppSelector((state) => state.compareReducer.season);
  const neutral_site = useAppSelector((state) => state.compareReducer.neutral_site);
  const teams = useAppSelector((state) => state.compareReducer.teams);
  const team_id_x_coach = useAppSelector((state) => state.compareReducer.team_id_x_coach);
  const team_id_x_coach_rank = useAppSelector((state) => state.compareReducer.team_id_x_coach_rank);
  const team_id_x_conference_rank = useAppSelector((state) => state.compareReducer.team_id_x_conference_rank);

  // the season is the one value a seeded store always has
  if (!season) {
    return initial;
  }

  return {
    home_team_id, away_team_id, season, neutral_site, teams, team_id_x_coach, team_id_x_coach_rank, team_id_x_conference_rank,
  };
};

export default useSelection;

'use server';

import { Suspense } from 'react';

import { useServerAPI } from '@/components/serverAPI';
import Organization from '@/components/helpers/Organization';

import HeaderClientWrapper from '@/components/generic/Compare/Header/ClientWrapper';
import HeaderClient from '@/components/generic/Compare/Header/Client';

import NavBar from '@/components/generic/Compare/NavBar';
import Splash from '@/components/generic/Compare/Splash';

import TeamServer from '@/components/generic/Compare/Contents/Team/Server';
import PlayerServer from '@/components/generic/Compare/Contents/Player/Server';
import TrendsServer from '@/components/generic/Compare/Contents/Trends/Server';
import ScoutingServer from '@/components/generic/Compare/Contents/Scouting/Server';
import HistoryServer from '@/components/generic/Compare/Contents/History/Server';

import { resolveView } from '@/components/generic/Compare/views';
import Loading from '@/components/generic/Compare/Loading';
import PredictionLoader from '@/components/generic/Compare/PredictionLoader';
import ContentsWrapper from '@/components/generic/Compare/ContentsWrapper';
import ReduxWrapper from '@/components/generic/Compare/ReduxWrapper';
import Surface from '../Surface';
import { General, Team } from '@srating-io/types';


type CompareData = {
  teams: {[team_id: string]: Team.loadTeamResults};
  team_id_x_coach: {[team_id: string]: General.Coach};
  seasons: number[];
};

export type getDecorateCompare = {
  home_team_id?: string;
  away_team_id?: string;
  division_id?: string;
  view: string;
  subview?: string;
  season?: number;
  neutral_site: boolean;
};

class Compare extends Surface {
  // constructor() {
  //   super();
  // }


  async getMetaData() {
    const organization_id = this.getOrganizationID();
    const sportText = Organization.getSportText({ organization_id });

    return {
      title: 'sRating | Compare tool',
      description: `Compare any ${sportText} team statistics`,
      openGraph: {
        title: 'Compare tool',
        description: `Compare any ${sportText} team statistics`,
      },
      twitter: {
        card: 'summary',
        title: 'Compare tool',
        description: `Compare any ${sportText} team statistics`,
      },
    };
  }


  /**
   * What the header needs: each team, its coach that season, and the seasons both have played.
   */
  async getData({ season, team_ids }: { season: number; team_ids: string[]; }): Promise<CompareData> {
    const revalidateSeconds = 60 * 60 * 2; // 2 hours

    const organization_id = this.getOrganizationID();
    const division_id = this.getDivisionID();

    // an empty list would read every row
    if (!team_ids.length) {
      return { teams: {}, team_id_x_coach: {}, seasons: [] };
    }

    const [loadedTeams, team_season_conferences, coach_team_seasons]: [Team.loadTeamResults[], General.TeamSeasonConferences, General.CoachTeamSeasons] = await Promise.all([
      Promise.all(team_ids.map((team_id) => useServerAPI({
        class: 'team',
        function: 'loadTeam',
        arguments: {
          organization_id,
          division_id,
          team_id,
          season,
        },
        cache: revalidateSeconds,
      }))),
      useServerAPI({
        class: 'team_season_conference',
        function: 'read',
        arguments: {
          team_id: team_ids,
          organization_id,
        },
        cache: revalidateSeconds,
      }),
      useServerAPI({
        class: 'coach_team_season',
        function: 'read',
        arguments: {
          team_id: team_ids,
          season,
          organization_id,
        },
        cache: revalidateSeconds,
      }),
    ]);

    const teams: CompareData['teams'] = {};

    team_ids.forEach((team_id, index) => {
      teams[team_id] = loadedTeams[index];
    });

    const team_id_x_seasons: {[team_id: string]: Set<number>} = {};

    for (const row of Object.values(team_season_conferences || {})) {
      (team_id_x_seasons[row.team_id] ??= new Set()).add(row.season);
    }

    const [first, ...rest] = team_ids.map((team_id) => team_id_x_seasons[team_id] || new Set<number>());
    const seasons = [...first].filter((value) => rest.every((other) => other.has(value))).sort((a, b) => b - a);

    // a coach who left mid season has an end date, the one who finished it does not
    const team_id_x_coach_id: {[team_id: string]: string} = {};

    for (const row of Object.values(coach_team_seasons || {})) {
      if (!(row.team_id in team_id_x_coach_id) || !row.end_date) {
        team_id_x_coach_id[row.team_id] = row.coach_id;
      }
    }

    const coach_ids = Object.values(team_id_x_coach_id);
    const coaches: General.Coaches = coach_ids.length ? await useServerAPI({
      class: 'coach',
      function: 'read',
      arguments: {
        coach_id: coach_ids,
      },
      cache: revalidateSeconds,
    }) : {};

    const team_id_x_coach: CompareData['team_id_x_coach'] = {};

    for (const team_id in team_id_x_coach_id) {
      const coach = coaches && coaches[team_id_x_coach_id[team_id]];

      if (coach) {
        team_id_x_coach[team_id] = coach;
      }
    }

    return { teams, team_id_x_coach, seasons };
  }



  async getDecorate(
    { home_team_id, away_team_id, division_id = this.getDivisionID(), season = this.getCurrentSeason(), view, subview, neutral_site = false }:
    getDecorateCompare,
  ) {
    const organization_id = this.getOrganizationID();

    const team_ids = [...new Set([away_team_id, home_team_id].filter((id): id is string => Boolean(id)))];

    const { teams, team_id_x_coach, seasons } = await this.getData({ season, team_ids });

    const initial = {
      home_team_id: home_team_id || null, away_team_id: away_team_id || null, season, neutral_site, teams, team_id_x_coach,
    };

    const current = resolveView({ view, subview, organization_id });

    const getContent = () => {
      if (!home_team_id || !away_team_id) {
        return <Splash />;
      }

      const props = { organization_id, division_id, home_team_id, away_team_id, season };

      const views = {
        team: <TeamServer {...props} />,
        player: <PlayerServer {...props} />,
        trends: <TrendsServer {...props} />,
        scouting: <ScoutingServer {...props} teams = {teams} />,
        history: <HistoryServer {...props} />,
      };

      return (
        <Suspense key = {`${current.view}_${away_team_id}_${home_team_id}_${season}`} fallback = {<Loading />}>
          {views[current.view]}
        </Suspense>
      );
    };

    return (
      <ReduxWrapper
        organization_id={organization_id}
        division_id={division_id}
        home_team_id = {home_team_id}
        away_team_id = {away_team_id}
        season = {season}
        neutral_site = {neutral_site}
        teams = {teams}
        team_id_x_coach = {team_id_x_coach}
        seasons = {seasons}
        view = {current.view}
        subview = {current.subview}
      >
        <HeaderClientWrapper organization_id = {organization_id} division_id = {division_id} hasTeams = {Boolean(home_team_id && away_team_id)}>
          <HeaderClient organization_id = {organization_id} division_id = {division_id} initial = {initial} />
        </HeaderClientWrapper>
        <NavBar organization_id = {organization_id} view = {current.view} initial = {initial} />
        <PredictionLoader organization_id = {organization_id} division_id = {division_id} season = {season} />
        <ContentsWrapper>
          {getContent()}
        </ContentsWrapper>
      </ReduxWrapper>
    );
  }
}

export default Compare;

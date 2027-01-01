'use server';

import Organization from '@/components/helpers/Organization';
import StatsClientWrapper from '@/components/generic/Picks/Stats/ClientWrapper';
import StatsServer from '@/components/generic/Picks/Stats/Server';
import StatsLoading from '@/components/generic/Picks/Stats/Loading';
import SubNavBar from '@/components/generic/Picks/SubNavBar';
import PicksComponent from '@/components/generic/Picks/Picks';
import { ClientSkeleton as StatsLoaderClientSkeleton } from '@/components/generic/Picks/StatsLoader/Client';
import StatsLoaderServer from '@/components/generic/Picks/StatsLoader/Server';
import { ClientSkeleton as AccuracyLoaderClientSkeleton } from '@/components/generic/Picks/AccuracyLoader/Client';
import AccuracyLoaderServer from '@/components/generic/Picks/AccuracyLoader/Server';
import Calculator from '@/components/generic/Picks/Calculator';
import PicksLoader from '@/components/generic/Picks/PicksLoader';
import ContentsWrapper from '@/components/generic/Picks/ContentsWrapper';
import DateBar from '@/components/generic/DateBar';
import { Suspense } from 'react';
import ReduxWrapper from '@/components/generic/Picks/ReduxWrapper';
import { Dates } from '@esmalley/ts-utils';
import Games from '../Games';


export type getDecoratePicks = {
  view: string;
  season?: number;
  division_id?: string;
  date?: string;
};

class Picks extends Games {
  // constructor() {
  //   super();
  // }


  async getMetaData() {
    const organization_id = this.getOrganizationID();

    const sportText = Organization.getSportText({ organization_id });

    return {
      title: `sRating | ${sportText} score projections`,
      description: `Model-based score and win-probability projections for each ${sportText} game`,
      openGraph: {
        title: `sRating.io ${sportText} projections`,
        description: `Model-based score and win-probability projections for each ${sportText} game`,
      },
      twitter: {
        card: 'summary',
        title: `${sportText} score projections`,
      },
    };
  }



  async getDecorate(
    { view, season = this.getCurrentSeason(), division_id = this.getDivisionID(), date }:
    getDecoratePicks,
  ) {
    const organization_id = this.getOrganizationID();
    const dates = await this.getDates({ season, organization_id, division_id });
    const selectedDate = date || Dates.getClosestDate(Dates.getTodayEST(), dates);
    const games = await this.getGames({ dates: [selectedDate], organization_id, division_id });

    // all the loader needs, so a tab that lists no games does not send every team and market line
    const starts = Object.fromEntries(Object.values(games).map(({ game_id, status, start_timestamp }) => [game_id, { game_id, status, start_timestamp }]));

    return (
      <>
        <ReduxWrapper view = {view} season = {season}>
          <DateBar dates = {dates} date = {selectedDate} />
          <SubNavBar />
          <PicksLoader organization_id={organization_id} division_id={division_id} date = {selectedDate} games = {starts} />

          <ContentsWrapper>
            <>
              {
                view === 'picks' ?
                  <>
                    <PicksComponent games = {games} />
                    <Suspense key = {selectedDate} fallback = {<AccuracyLoaderClientSkeleton />}>
                      <AccuracyLoaderServer organization_id={organization_id} division_id={division_id} date = {selectedDate} season = {season} />
                    </Suspense>
                  </>
                  : ''
              }
              <Suspense key = {selectedDate} fallback = {<StatsLoaderClientSkeleton />}>
                <StatsLoaderServer game_ids={Object.keys(games)} organization_id={organization_id} division_id={division_id} season={season} />
              </Suspense>

              {view === 'calculator' ? <div><Calculator games = {games} date = {selectedDate} /></div> : ''}

              {
                view === 'stats' ?
                <StatsClientWrapper>
                  <Suspense key = {selectedDate} fallback = {<StatsLoading />}>
                    <StatsServer organization_id={organization_id} division_id={division_id} date = {selectedDate} season = {season} />
                  </Suspense>
                </StatsClientWrapper>
                  : ''
              }
            </>
          </ContentsWrapper>
        </ReduxWrapper>
      </>
    );
  }
}

export default Picks;

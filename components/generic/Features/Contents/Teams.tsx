'use client';

import { ChartDivergingBars, ChartDumbbell, ChartRankStrip, ChartSequenceStrip } from '@/components/generic/Chart';
import { useAppSelector } from '@/redux/hooks';

import { travelAway, travelHome } from '../../Home/Contents/Tour/data/travel';
import {
  divergingBars, dumbbellRows, LEAGUE_SIZE, rankStripRows, SEASON, sequenceCells, TEAM_NAME,
} from '../../Home/Contents/Tour/data/team';
import { TravelSeasonExample } from '../../Home/Contents/Tour/examples/TravelExample';
import Panel from '../../Home/Contents/Tour/Panel';
import type { Feature } from '../features';
import Layout from '../Layout';
import Question from '../Question';
import TeamFinder from '../TeamFinder';

const notes = [
  {
    title: 'What is on a team page',
    body: 'The schedule with results and ranks, team and player stats, trends over the season, and the home venue. Men\'s Division I basketball teams also have a Staff tab.',
  },
  {
    title: 'How miles are counted',
    body: 'In straight lines between venues, not the real flight or bus route. With more than two days between a road game and the next one, we assume the team went home first.',
  },
  {
    title: 'What the ranks compare',
    body: 'Each rank is against every team in the same division, so first is the best in the country and not just the conference.',
  },
  {
    title: 'What costs money',
    body: 'Win chances for games still to come need a subscription, from $5 a month. Everything else on the page is free.',
  },
];

const Teams = ({ feature }: { feature: Feature }) => {
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const division_id = useAppSelector((state) => state.organizationReducer.division_id);

  return (
    <Layout
      feature = {feature}
      action = {<TeamFinder slug = 'teams' organization_id = {organization_id} division_id = {division_id} />}
      notes = {notes}
      post = {{ href: '/blog/game-travel', title: 'how travel is measured' }}
    >
      <Question
        title = 'How hard was the season?'
        body = 'One cell for each game, shaded by how good the opponent was, with the result under it. A record tells you how many they won. This tells you against whom.'
      >
        <Panel span = {3} reserve = {100} caption = {`${TEAM_NAME}'s ${SEASON} season. All three losses came in its dozen hardest games.`}>
          <ChartSequenceStrip cells = {sequenceCells} title = {`${TEAM_NAME} ${SEASON}`} scaleLow = 'weaker' scaleHigh = 'stronger' />
        </Panel>
      </Question>

      <Question
        title = 'What is the team good at?'
        body = 'Every stat has a national rank, and the page pulls out the ones that stand out, good and bad.'
      >
        <Panel span = {1} reserve = {230} caption = {`Where ${TEAM_NAME} ranked, out of ${LEAGUE_SIZE} teams.`}>
          <ChartRankStrip rows = {rankStripRows} max = {LEAGUE_SIZE} title = 'Where they rank' />
        </Panel>
        <Panel span = {1} reserve = {290} caption = 'The best and the worst of the stat sheet.'>
          <ChartDivergingBars bars = {divergingBars} title = 'What stands out' limit = {10} />
        </Panel>
        <Panel span = {1} reserve = {180} caption = 'Win rate at home and on the road, then in and out of the conference.'>
          <ChartDumbbell
            rows = {dumbbellRows}
            domain = {[0, 100]}
            fromLabel = 'home / conference'
            toLabel = 'road / non-conference'
            title = 'Same team, different week'
          />
        </Panel>
      </Question>

      <Question
        title = 'How far have they traveled?'
        body = 'The schedule has a travel view with every trip, the days of rest and the miles still to come.'
      >
        <Panel
          span = {3}
          reserve = {260}
          caption = {`Season miles for ${travelAway.name} and ${travelHome.name}, through their game on December 4, 2026: 10,083 against 3,040.`}
        >
          <TravelSeasonExample />
        </Panel>
      </Question>
    </Layout>
  );
};

export default Teams;

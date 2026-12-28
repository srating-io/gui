'use client';

import { ChartCorrelationMatrix, ChartHistogram } from '@/components/generic/Chart';

import { correlationMeasures, marginMarker, marginValues, SEASON } from '../../Home/Contents/Tour/data/ranking';
import RankingExample from '../../Home/Contents/Tour/examples/RankingExample';
import Panel from '../../Home/Contents/Tour/Panel';
import type { Feature } from '../features';
import Layout from '../Layout';
import Question from '../Question';

const notes = [
  {
    title: 'How teams are ranked',
    body: 'The order starts from our own elo rating. It moves after every game, based on who a team played and where.',
  },
  {
    title: 'What you can rank',
    body: 'Teams, players, coaches and conferences in both sports. College basketball also has the transfer portal.',
  },
  {
    title: 'Narrow it down',
    body: 'Filter to a conference, a position or a class. Choose which columns to show, or color every cell by where it ranks.',
  },
  {
    title: 'Wins above bubble',
    body: 'New for college basketball: how many more games a team has won than a bubble team would have against the same schedule. It starts with the 2026-27 season.',
  },
  {
    title: 'Take it with you',
    body: 'CSV downloads are part of the API plans, which start at $25 a month. Reading and sorting the tables is free.',
  },
];

const Rankings = ({ feature }: { feature: Feature }) => (
  <Layout feature = {feature} notes = {notes} post = {{ href: '/blog/revised-elo-calculation', title: 'how elo is calculated' }}>
    <Question
      title = 'Who is best at what?'
      body = 'Click a column to sort by it. The colors show where each number ranks, so a weak spot on a good team stands out right away.'
    >
      <Panel span = {3} reserve = {300} paper = {false} caption = {`College basketball teams in ${SEASON}. Try sorting it.`}>
        <RankingExample heatMap showCta = {false} />
      </Panel>
    </Question>

    <Question
      title = 'Is twentieth good?'
      body = 'A rank does not say how close the next team is. The spread shows where the league bunches up, and how far the best teams pull away.'
    >
      <Panel span = {3} reserve = {280} caption = {`Efficiency margin for every Division I team in ${SEASON}.`}>
        <ChartHistogram values = {marginValues} marker = {marginMarker} xLabel = 'Efficiency margin' noun = 'teams' height = {260} />
      </Panel>
    </Question>

    <Question
      title = 'Which stats matter?'
      body = 'See how each stat moves with every other one. If a stat sits near zero against winning, it probably is not telling you much.'
    >
      <Panel span = {3} reserve = {490}>
        <ChartCorrelationMatrix measures = {correlationMeasures} explanation = 'Darker means the two move together. The color says which way.' />
      </Panel>
    </Question>
  </Layout>
);

export default Rankings;

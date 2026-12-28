'use client';

import { ChartCalibration } from '@/components/generic/Chart';

import { calibrationPoints, SEASON } from '../../Home/Contents/Tour/data/team';
import Panel from '../../Home/Contents/Tour/Panel';
import type { Feature } from '../features';
import Layout from '../Layout';
import Question from '../Question';

const games = calibrationPoints.reduce((sum, point) => sum + point.total, 0);
const seventies = calibrationPoints.find((point) => point.key === '70');

const notes = [
  {
    title: 'What the model learned from',
    body: 'More than 75,000 college basketball games over 10+ years, and more than 20,000 college football games over 20+ years.',
  },
  {
    title: 'How we grade it',
    body: 'We grade the projection made before the game, never one changed afterward. The record covers today, the past week and month, this season and all time.',
  },
  {
    title: 'A chance is not a promise',
    body: 'A team with a 70% chance should lose about three times in ten. One surprise does not mean the model was wrong. A whole season of them would.',
  },
  {
    title: 'What it costs',
    body: 'One subscription covers both sports: $5 a month or $20 a year. The accuracy record is free, so you can check it before you pay.',
  },
  {
    title: 'For your own code',
    body: 'The same projections come through the API, starting with the Basic plan at $25 a month.',
  },
];

const Projections = ({ feature }: { feature: Feature }) => (
  <Layout feature = {feature} notes = {notes} post = {{ href: '/blog/2023-projection-accuracy-review', title: 'a full season of projections, reviewed' }}>
    <Question
      title = 'When it says 70%, is it 70%?'
      body = {
        `We sort every projection by how sure it was, then count how often it was right. In the ${SEASON} college basketball season, teams given a 70-80% chance ` +
        `won ${seventies?.correct.toLocaleString('en-US')} of ${seventies?.total.toLocaleString('en-US')} games, or ${seventies?.observed}%.`
      }
    >
      <Panel
        span = {3}
        reserve = {380}
        caption = {
          `${games.toLocaleString('en-US')} games from ${SEASON}. On the line is right on. Below it the model was too sure, above it too careful. ` +
          'Bigger marks have more games behind them.'
        }
      >
        <ChartCalibration points = {calibrationPoints} height = {340} />
      </Panel>
    </Question>

    <Question
      title = 'What do you get for each game?'
      body = {
        'A win chance for both teams, a projected score and the margin between them, for every scheduled game in college basketball and football. ' +
        'You will find them on the projections page, on each game\'s page and all the way down a team\'s schedule.'
      }
    />

    <Question
      title = 'How far off are the scores?'
      body = 'The accuracy record tracks that too. It shows how many points the projected margin missed by, game by game, along with the average miss.'
    />
  </Layout>
);

export default Projections;

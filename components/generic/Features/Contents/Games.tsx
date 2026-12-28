'use client';

import { getChartPalette } from '@/components/generic/Chart';
import GameFlow from '@/components/generic/Game/Contents/Charts/GameFlow';
import { useTheme } from '@esmalley/react-material-ui';

import {
  gameFlowAway, gameFlowHome, gameFlowRows, gameFlowTitle,
} from '../../Home/Contents/Tour/data/game';
import { HeadToHeadExample } from '../../Home/Contents/Tour/examples/TravelExample';
import Panel from '../../Home/Contents/Tour/Panel';
import type { Feature } from '../features';
import Layout from '../Layout';
import Question from '../Question';
import Shot from '../Shot';

const notes = [
  {
    title: 'Before the game',
    body: 'The matchup compares both teams and their players, and shows the venue and how each team got there. College basketball games also have a scouting report you can print.',
  },
  {
    title: 'During the game',
    body: 'Scores, the clock and box scores update while you watch. You do not need to refresh.',
  },
  {
    title: 'After the game',
    body: 'Full box scores, charts and the play by play stay on the game\'s page for good.',
  },
  {
    title: 'Our projection',
    body: 'The win chance and projected score are made before the game and do not change once it starts. They need a subscription, from $5 a month.',
  },
  {
    title: 'How miles are counted',
    body: 'In straight lines between venues, not the real flight or bus route. A game with no known venue shows its trip as unknown.',
  },
];

const Games = ({ feature }: { feature: Feature }) => {
  const palette = getChartPalette(useTheme());

  return (
    <Layout feature = {feature} notes = {notes} post = {{ href: '/blog/game-travel', title: 'travel, and how far each team came to play' }}>
      <Question
        title = 'Was it ever in doubt?'
        body = 'A final score does not say whether a game was close. The flow shows who led, and by how much, from the opening tip to the end.'
      >
        <Panel
          span = {3}
          reserve = {200}
          caption = {`The ${gameFlowTitle}: ${gameFlowHome} 69, ${gameFlowAway} 63. ${gameFlowHome} trailed by three in the first half and never led by more than 11.`}
        >
          <GameFlow
            rows = {gameFlowRows}
            homeColor = {palette.series(0)}
            awayColor = {palette.series(1)}
            homeName = {gameFlowHome}
            awayName = {gameFlowAway}
          />
        </Panel>
      </Question>

      <Question
        title = 'How far did each team come?'
        body = 'One team may have slept in its own bed while the other crossed the country two days ago. Each game has a map of both trips.'
      >
        <Shot
          src = '/static/images/blog/game-travel/trip-map.webp'
          alt = 'Map with a line from Storrs, Connecticut to Chicago and a much shorter one from Champaign, Illinois'
          caption = 'Connecticut and Illinois, on the way to the United Center in Chicago on December 4, 2026. Map data from OpenStreetMap.'
          width = {1200}
          height = {924}
          maxWidth = {600}
        />
      </Question>

      <Question
        title = 'Who comes in fresher?'
        body = 'Miles, time zones, games and rest over the last week, the last two weeks and the season. The bar leans toward the fresher team.'
      >
        <Panel span = {3} reserve = {300} caption = 'The same game. Illinois was the fresher team, and won 90-68. Travel does not decide a game on its own.'>
          <HeadToHeadExample />
        </Panel>
      </Question>
    </Layout>
  );
};

export default Games;

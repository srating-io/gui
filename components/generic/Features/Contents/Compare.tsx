'use client';

import { ChartPercentileRadar } from '@/components/generic/Chart';

import { RANKED_PLAYERS, radarPlayer, radarSpokes, SEASON } from '../../Home/Contents/Tour/data/team';
import TrendsExample from '../../Home/Contents/Tour/examples/TrendsExample';
import Panel from '../../Home/Contents/Tour/Panel';
import type { Feature } from '../features';
import Layout from '../Layout';
import Question from '../Question';

const notes = [
  {
    title: 'Any two teams',
    body: 'They do not need to have a game coming up. Choose who is at home, or put them on a neutral floor.',
  },
  {
    title: 'Ranks beside the numbers',
    body: 'Every stat shows where it ranks in the country, so you do not have to know what a good number looks like.',
  },
  {
    title: 'What football is missing',
    body: 'Football has the team comparison. Comparing players is only for basketball so far.',
  },
  {
    title: 'What costs money',
    body: 'The win chance and projected score for the matchup come with a subscription, from $5 a month. The rest is free.',
  },
];

const Compare = ({ feature }: { feature: Feature }) => (
  <Layout feature = {feature} notes = {notes}>
    <Question
      title = 'Who is better right now?'
      body = 'A season average hides a hot month. Follow a stat over the whole season, next to the conference and the country, and you can see which way a team is heading.'
    >
      <Panel span = {3} reserve = {360} caption = 'A real season. Use the chips to switch the stat.'>
        <TrendsExample />
      </Panel>
    </Question>

    <Question
      title = 'How do the players match up?'
      body = 'See both rosters side by side, with where each player ranks in the country. Open a player to see his profile, which shows what kind of player he is and not just how much he scores.'
    >
      <Panel
        span = {3}
        reserve = {310}
        caption = {`The profile on ${radarPlayer}'s page for ${SEASON}, against all ${RANKED_PLAYERS.toLocaleString('en-US')} ranked players: one of the best shot blockers in the country, and few steals.`}
      >
        <ChartPercentileRadar spokes = {radarSpokes} max = {RANKED_PLAYERS} title = {`Skill profile · ${radarPlayer}`} height = {280} />
      </Panel>
    </Question>

    <Question
      title = 'What happened last time?'
      body = 'Past meetings between the two teams are listed under Trends, so you can see whether a rivalry has been one-sided.'
    />
  </Layout>
);

export default Compare;

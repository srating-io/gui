'use client';

import { Typography, useTheme } from '@esmalley/react-material-ui';

import Division from '@/components/helpers/Division';
import Organization from '@/components/helpers/Organization';

import Panel from '../../Home/Contents/Tour/Panel';
import { ImpactExample, LineupsExample } from '../examples/lazy';
import type { Feature } from '../features';
import Layout from '../Layout';
import Question from '../Question';
import Shot from '../Shot';
import TeamFinder from '../TeamFinder';

const notes = [
  {
    title: 'Who it covers',
    body: 'Every Division I men\'s team, starting with the 2026-27 season. Past seasons, women\'s basketball and other divisions are not there yet.',
  },
  {
    title: 'Where lineups come from',
    body: 'We rebuild them from the official play-by-play after each game ends. A game whose play-by-play has mistakes we cannot sort out is left out, and the page says how many games it used.',
  },
  {
    title: 'What Impact means',
    body: 'Points per 100 possessions better than an average player on the same team. It accounts for all ten players on the floor and starts from the box score, so do not use it to compare players on different teams.',
  },
  {
    title: 'What is not adjusted',
    body: 'Lineup numbers do not account for the opponent. Only Impact does. Early in the season a lineup may have less than one full game together, so check the minutes first.',
  },
  {
    title: 'How the planner ranks teams',
    body: 'It uses this season\'s ranks as a stand-in for next season\'s. Days are checked against the games announced so far.',
  },
  {
    title: 'What costs money',
    body: 'Only the win chance for each planned game, which comes with a $5 a month subscription. Lineups, impact, scouting reports and the rest of the planner are free.',
  },
];

const Staff = ({ feature }: { feature: Feature }) => {
  const theme = useTheme();

  const action = (
    <>
      <Typography type = 'subtitle1' style = {{ color: theme.text.primary, margin: '0px 0px 6px 0px' }}>Open your team</Typography>
      <TeamFinder slug = 'staff' organization_id = {Organization.getCBBID()} division_id = {Division.getD1()} view = 'staff' />
      <Typography type = 'body2' style = {{ color: theme.text.secondary, margin: '0px 0px 14px 0px' }}>
        On a staff and want something it does not do?{' '}
        <a href = 'mailto:contact@srating.io?subject=Staff%20tools' style = {{ color: theme.link.primary, textDecoration: 'none' }}>Email us</a>.
      </Typography>
    </>
  );

  return (
    <Layout feature = {feature} action = {action} notes = {notes} post = {{ href: '/blog/lineups', title: 'lineups and player impact' }}>
      <Question
        title = 'Which lineups work?'
        body = {
          'Every five that has shared the floor, with its minutes, plus/minus, and points scored and allowed per 100 possessions. ' +
          'Open one to see why it works: shooting, turnovers, rebounding and pace next to the opponent\'s. On your team\'s page you can also look at groups of four, three or two.'
        }
      >
        <Panel
          span = {3}
          reserve = {330}
          caption = {
            'Purdue, as of December 28, 2026. Its most used five is +29 per 100 possessions. With Benter and Harris in for Pierce and Ertel it is +42, ' +
            'in 41 minutes. Click a row to open it.'
          }
        >
          <LineupsExample />
        </Panel>
      </Question>

      <Question
        title = 'How much does each player help?'
        body = {
          'On court against on bench sounds fair, but it mostly tells you who a player shares the floor with. ' +
          'Impact also accounts for his teammates, the five he faced and where the game was played.'
        }
      >
        <Panel
          span = {3}
          reserve = {330}
          caption = 'The same Purdue team. It does a little better with C.J. Cox on the bench than on the floor, yet his Impact is third on the team.'
        >
          <ImpactExample />
        </Panel>
      </Question>

      <Question
        title = {'What would next season\'s schedule look like?'}
        body = {
          'Add non-conference opponents and see which quadrant each game lands in at home, on a neutral floor or away. You also get the miles, the days of rest and a warning ' +
          'when either team is already booked. The link saves the plan, so you can send it to the rest of the staff.'
        }
      >
        <Shot
          src = '/static/images/features/planner.webp'
          alt = 'A four game plan for Purdue: Valparaiso at home in quadrant 3, then Duke on a neutral floor, Marquette away and Tennessee away, all in quadrant 1'
          caption = 'A made-up plan for Purdue, on ranks from December 28, 2026. Quadrants are our own, from our rank.'
          width = {1308}
          height = {915}
        />
      </Question>

      <Question
        title = 'What decides the next game?'
        body = {
          'Every upcoming game has a scouting report you can print. It shows where you have the edge, what to watch, the stat lines that split each team\'s wins from its losses, ' +
          'how the opponent does against teams like yours, and who has been playing lately.'
        }
      >
        <Shot
          src = '/static/images/features/scouting.webp'
          alt = 'Scouting report on Purdue for Michigan, with edges, things to watch and the keys to winning for both teams'
          caption = {'The top of Michigan\'s report on Purdue for January 8, 2027, as of December 28, 2026.'}
          width = {1320}
          height = {1260}
        />
      </Question>
    </Layout>
  );
};

export default Staff;

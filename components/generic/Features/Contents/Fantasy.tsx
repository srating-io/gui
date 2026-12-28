'use client';

import FantasyMode from '@/components/helpers/FantasyMode';
import { Paper, Typography, useTheme } from '@esmalley/react-material-ui';

import { getModeColor, getModeIcon } from '../../Fantasy/Contents/Home/modeIcons';
import type { Feature } from '../features';
import Heading from '../Heading';
import Layout from '../Layout';
import Question from '../Question';

const notes = [
  {
    title: 'Which sports have what',
    body: 'Survivor works for college basketball, college football and the NBA. Draft and bracket leagues are for college basketball.',
  },
  {
    title: 'Official pools',
    body: 'We run them, they are free to enter, and a new one opens every month.',
  },
  {
    title: 'Your own league',
    body: 'Keep it private and invite friends, or make it public so anyone can join.',
  },
  {
    title: 'Scoring takes care of itself',
    body: 'Standings update as games finish. Nobody has to keep a spreadsheet.',
  },
  {
    title: 'If you forget a survivor round',
    body: 'You get a reminder about an hour before the deadline. Miss it, and you get one of the best teams you have left.',
  },
];

const Fantasy = ({ feature }: { feature: Feature }) => {
  const theme = useTheme();

  return (
    <Layout feature = {feature} notes = {notes} post = {{ href: '/blog/survivor-fantasy', title: 'how survivor works' }}>
      <Question title = 'What can you play?' body = 'Three games, from one choice a week to a full roster.'>
        {FantasyMode.getModes().map((mode) => {
          const Icon = getModeIcon(mode.code);

          return (
            <Paper key = {mode.code} style = {{ padding: 16, height: '100%', boxSizing: 'border-box' }}>
              <div style = {{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                <Icon style = {{ color: getModeColor(theme, mode.code), fontSize: 24, marginRight: 8 }} />
                <Heading level = {3} style = {{ margin: 0 }}>{mode.label}</Heading>
              </div>
              <Typography type = 'body2' style = {{ color: theme.text.secondary, marginBottom: 10 }}>{mode.tagline}</Typography>
              <ol style = {{ margin: 0, paddingLeft: 20 }}>
                {mode.steps.map((step) => <li key = {step} style = {{ marginBottom: 6 }}><Typography type = 'body2'>{step}</Typography></li>)}
              </ol>
            </Paper>
          );
        })}
      </Question>

      <Question
        title = 'Short on time?'
        body = {
          'Try survivor. Each round you choose one team to win. If it wins, you are still in. The catch is that you can only use each team once, ' +
          'so taking the best team today means not having it later.'
        }
      />

      <Question
        title = 'Want to follow a whole season?'
        body = 'Draft a roster in a live room with your friends. Your players score on their real stats, and the standings keep up on their own.'
      />
    </Layout>
  );
};

export default Fantasy;

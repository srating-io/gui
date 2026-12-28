'use client';

import type { Feature } from '../features';
import Layout from '../Layout';
import Question from '../Question';
import Shot from '../Shot';

const notes = [
  {
    title: 'Automatic bids',
    body: 'Each of the 32 conferences gets one. Until its tournament is won, we give it to the team leading the standings, and our rank breaks ties.',
  },
  {
    title: 'At-large bids and seeds',
    body: 'The other 44 spots go to the best teams left, by an even blend of our rank and wins above bubble. The same blend sets the seeds.',
  },
  {
    title: 'Regions',
    body: 'Teams from the same conference are kept apart early, the way the committee does it. Travel and host sites are not counted, so treat the regions as a rough guide.',
  },
  {
    title: 'What it does not know',
    body: 'It leaves out injuries, and it is not a guess at what the committee will do. It is who has earned a spot so far.',
  },
  {
    title: 'Whose bracket it is',
    body: 'Ours. It is not made by, or affiliated with, the NCAA.',
  },
];

const Bracket = ({ feature }: { feature: Feature }) => (
  <Layout feature = {feature} notes = {notes} post = {{ href: '/blog/bracket-projection', title: 'how the bracket is built' }}>
    <Question
      title = 'Who is on the bubble?'
      body = 'The teams on either side of the cut: the last ones with a bye, the last ones in, and the first eight out.'
    >
      <Shot
        src = '/static/images/blog/bracket-projection/bubble.webp'
        alt = {'The first eight teams out: George Washington, Georgia, Iowa, South Carolina, Auburn, Mississippi State, Saint Mary\'s and N.C. State'}
        caption = 'The first eight out on December 28, 2026. It has probably moved since.'
        width = {1124}
        height = {760}
      />
    </Question>

    <Question
      title = 'How many teams does each conference get?'
      body = 'The seed list has every team in the field with its record and rank. Click a conference to highlight everyone it has in, or search for a team.'
    >
      <Shot
        src = '/static/images/blog/bracket-projection/field.webp'
        alt = 'Bids by conference, led by the Big 12 with 11, above the 1 and 2 seeds on the seed list'
        caption = 'The top of the Field page on December 28, 2026.'
        width = {1280}
        height = {848}
      />
    </Question>

    <Question
      title = 'Has a team earned it?'
      body = {
        'Two teams can both be 11-3 without having done the same thing. Wins above bubble asks how many games a bubble team would have won against your schedule, ' +
        'then counts how many more you won. Above zero is better than a bubble team. Below zero is worse.'
      }
    />
  </Layout>
);

export default Bracket;

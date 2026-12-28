'use client';

import GroupsIcon from '@esmalley/react-material-icons/Groups';
import { useTheme } from '@esmalley/react-material-ui';

import Art from '../../../Features/art';
import Stage from '../../../Features/art/Stage';
import Panel from './Panel';
import Section from './Section';

/**
 * The staff tools. They live on a tab inside each team's page, so this is the one place a coach who
 * has never opened a team would find out that they exist.
 *
 * Always college basketball, whichever sport the visitor is in: it is the only one with lineups.
 */
const Staff = () => {
  const theme = useTheme();

  return (
    <Section
      eyebrow = 'For coaching staffs'
      headline = 'Know which five play best together.'
      body = {'Free tools for college basketball staffs, for every Division I men\'s team. No account needed.'}
      bullets = {['Find your best lineups', 'See how much each player helps', 'Print a scouting report', 'Plan next season']}
      icon = {<GroupsIcon style = {{ fontSize: 22, color: theme.primary.main }} />}
      href = '/cbb/team/purdue?view=staff'
      cta = 'See an example team'
      feature = 'staff'
    >
      {[1, 2, 3].map((index) => (
        <Panel key = {index} reserve = {320} paper = {false}>
          <Stage slug = 'staff' minHeight = {320}><Art slug = 'staff' index = {index} /></Stage>
        </Panel>
      ))}
    </Section>
  );
};

export default Staff;

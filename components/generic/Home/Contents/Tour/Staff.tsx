'use client';

import GroupsIcon from '@esmalley/react-material-icons/Groups';
import { useTheme } from '@esmalley/react-material-ui';

import { ImpactExample, LineupsExample } from './examples/lazy';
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
      body = {
        'Every Division I men\'s basketball team has a Staff tab: how each lineup scores and defends, how much each player ' +
        'helps, and a planner for next season\'s schedule. It is free, with no account.'
      }
      bullets = {[
        'Lineups and groups of two to four',
        'Player impact, adjusted for who else is on the floor',
        'Non-conference schedule planner',
        'Scouting reports you can print',
      ]}
      icon = {<GroupsIcon style = {{ fontSize: 22, color: theme.primary.main }} />}
      href = '/cbb/team/purdue?view=staff'
      cta = 'See a staff page'
      feature = 'staff'
    >
      <Panel
        span = {3}
        reserve = {330}
        paper = {false}
        caption = 'Which lineups work? Purdue, as of December 28, 2026, in points per 100 possessions. Click a row to see its shooting, turnovers and rebounding.'
      >
        <div style = {{ marginBottom: 16 }}><LineupsExample /></div>
      </Panel>

      <Panel
        span = {3}
        reserve = {330}
        paper = {false}
        caption = 'How much does each player help? Impact accounts for his teammates and the five he faced, which on court against on bench does not.'
      >
        <ImpactExample />
      </Panel>
    </Section>
  );
};

export default Staff;

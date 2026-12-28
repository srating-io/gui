'use client';

import CheckIcon from '@esmalley/react-material-icons/Check';
import { Typography, useTheme } from '@esmalley/react-material-ui';

import type { FeatureSlug } from '../features';
import { getFeatureColor } from '../icons';
import { Bars, Big, Card, Chips, Line, Rows, Versus } from './parts';

/**
 * The pictures for each feature: the one beside the headline, then one for each of its points.
 *
 * The numbers are real and dated unless the card says it is an example. 2026 is the finished
 * 2025-26 season, so those do not go stale; the rest name their day.
 */

const STAFF_NOTE = 'Purdue, December 28, 2026. Points better than the opponent per 100 trips down the floor.';

// Michigan's lead through the 2026 national championship, and its rating through that season
const LEAD = [0, 0, 0, 3, 5, 5, 4, 1, 0, -3, -3, -3, -1, -2, -2, -2, 2, 3, 3, 5, 4, 4, 4, 4, 7, 5, 6, 8, 11, 9, 7, 7, 9, 7, 5, 7, 9, 9, 10, 7, 6, 9, 5, 4, 6];
const RATING = [19.7, 21.7, 43.4, 44.2, 43, 43.5, 46.1, 40.5, 37.4, 35.8, 35.8, 35.4, 34.6, 33.7, 31.6, 32.1];

type Picture = React.ComponentType<{ color: string }>;

const art: {[slug in FeatureSlug]: [Picture, Picture, Picture, Picture]} = {
  staff: [
    () => (
      <Card title = 'When these five play together' note = {STAFF_NOTE}>
        <Big value = '+42' label = 'Jacobsen, West, Cox, Benter, Harris' tone = 'good' />
      </Card>
    ),
    () => (
      <Card title = 'Who should play together?' note = {STAFF_NOTE}>
        <Rows
          rows = {[
            { label: 'With Benter and Harris', detail: 'Jacobsen, West, Cox', value: '+42', tone: 'good' },
            { label: 'With Pierce and Ertel', detail: 'Jacobsen, West, Cox', value: '+29', tone: 'good' },
            { label: 'With Benter and Ertel', detail: 'Jacobsen, West, Cox', value: '-8', tone: 'bad' },
          ]}
        />
      </Card>
    ),
    () => (
      <Card title = 'How Purdue wins' note = 'Purdue, December 28, 2026.'>
        <Rows
          rows = {[
            { label: 'Makes 32% or more of its threes', value: '8-2', tone: 'good' },
            { label: 'Does not', value: '0-4', tone: 'bad' },
          ]}
        />
      </Card>
    ),
    () => (
      <Card title = 'Next season' note = 'An example plan for Purdue.'>
        <Rows
          rows = {[
            { label: 'Valparaiso', detail: 'Home', value: 'Easier' },
            { label: 'Duke', detail: 'Neutral floor', value: 'Toughest', tone: 'bad' },
            { label: 'Marquette', detail: 'Away', value: 'Toughest', tone: 'bad' },
          ]}
        />
      </Card>
    ),
  ],
  rankings: [
    () => (
      <Card title = 'College basketball' note = 'Final 2026 rankings.'>
        <Rows
          rows = {[
            { lead: '1', label: 'Michigan', value: '37-3' },
            { lead: '2', label: 'Arizona', value: '36-3' },
            { lead: '3', label: 'Duke', value: '35-3' },
            { lead: '4', label: 'Florida', value: '27-8' },
          ]}
        />
      </Card>
    ),
    () => (
      <Card title = 'Purdue' note = '2026 season, out of 365 teams.'>
        <Rows rows = {[{ label: 'Offense', value: '2nd', tone: 'good' }, { label: 'Defense', value: '156th', tone: 'bad' }]} />
      </Card>
    ),
    () => <Card><Chips labels = {['Teams', 'Players', 'Coaches', 'Conferences', 'Transfers']} /></Card>,
    () => <Card><Big value = '20' label = 'seasons to look back on' /></Card>,
  ],
  projections: [
    ({ color }) => (
      <Card title = 'Tonight' note = 'An example.'>
        <Bars color = {color} bars = {[{ label: 'Your team', value: '72%', share: 0.72 }, { label: 'Their team', value: '28%', share: 0.28 }]} />
        <Typography type = 'body1' style = {{ textAlign: 'center' }}>Projected score: 78-71</Typography>
      </Card>
    ),
    () => <Card note = {'Men\'s college basketball, 2026 season.'}><Big value = '4,561' label = 'winners we got right, out of 6,292 games' tone = 'good' /></Card>,
    ({ color }) => (
      <Card title = 'How often they really won' note = {'Men\'s college basketball, 2026 season.'}>
        <Bars
          color = {color}
          bars = {[
            { label: 'We said 60 to 70%', value: '65%', share: 0.65 },
            { label: 'We said 70 to 80%', value: '75%', share: 0.75 },
            { label: 'We said 80 to 90%', value: '84%', share: 0.84 },
          ]}
        />
      </Card>
    ),
    () => <Card><Big value = '$20' label = 'for the whole year' /></Card>,
  ],
  compare: [
    () => (
      <Card note = '2026 season.'>
        <Versus
          left = 'Michigan'
          right = 'Connecticut'
          rows = {[
            { label: 'Record', left: '37-3', right: '34-6', better: 'left' },
            { label: 'Offense', left: '6th', right: '50th', better: 'left' },
            { label: 'Defense', left: '6th', right: '14th', better: 'left' },
            { label: 'Schedule', left: '2nd', right: '17th', better: 'left' },
          ]}
        />
      </Card>
    ),
    () => (
      <Card note = '2026 season, out of 365 teams.'>
        <Versus
          left = 'Duke'
          right = 'Purdue'
          rows = {[
            { label: 'Offense', left: '4th', right: '2nd', better: 'right' },
            { label: 'Defense', left: '2nd', right: '156th', better: 'left' },
          ]}
        />
      </Card>
    ),
    () => (
      <Card title = 'Aday Mara, Michigan' note = '2026 season, out of 5,634 players.'>
        <Rows
          rows = {[
            { label: 'Blocking shots', value: '45th', tone: 'good' },
            { label: 'Shooting', value: '262nd', tone: 'good' },
            { label: 'Steals', value: '4,013th', tone: 'bad' },
          ]}
        />
      </Card>
    ),
    ({ color }) => <Card title = {'Michigan\'s season'} note = 'Its rating from November 2025 to March 2026.'><Line values = {RATING} color = {color} /></Card>,
  ],
  teams: [
    () => (
      <Card title = 'Michigan' note = '2026 season.'>
        <Rows rows = {[{ label: 'Record', value: '37-3' }, { label: 'At home', value: '14-1' }, { label: 'On the road', value: '11-0' }, { label: 'National rank', value: '1st', tone: 'good' }]} />
      </Card>
    ),
    () => (
      <Card title = 'Michigan' note = '2026 season, out of 365 teams.'>
        <Rows
          rows = {[
            { label: 'Blocks', value: '2nd', tone: 'good' },
            { label: 'Shooting', value: '4th', tone: 'good' },
            { label: 'Turnovers', value: '239th', tone: 'bad' },
          ]}
        />
      </Card>
    ),
    () => (
      <Card title = {'Michigan\'s first games'} note = '2026 season.'>
        <Rows
          rows = {[
            { label: 'Oakland', detail: 'Won 121-78', value: 'Easier' },
            { label: 'Wake Forest', detail: 'Won 85-84', value: 'Harder' },
            { label: 'Gonzaga', detail: 'Won 101-61', value: 'Hardest', tone: 'bad' },
          ]}
        />
      </Card>
    ),
    ({ color }) => (
      <Card title = 'Miles traveled' note = 'Through December 4, 2026.'>
        <Bars color = {color} bars = {[{ label: 'Connecticut', value: '10,083', share: 1 }, { label: 'Illinois', value: '3,040', share: 0.3 }]} />
      </Card>
    ),
  ],
  games: [
    () => (
      <Card title = 'Final' note = '2026 national championship.'>
        <Rows rows = {[{ label: 'Michigan', value: '69', tone: 'good' }, { label: 'Connecticut', value: '63' }]} />
      </Card>
    ),
    ({ color }) => (
      <Card title = 'The trip to Chicago' note = 'December 4, 2026.'>
        <Bars color = {color} bars = {[{ label: 'Connecticut', value: '793 miles', share: 1 }, { label: 'Illinois', value: '127 miles', share: 0.16 }]} />
      </Card>
    ),
    () => (
      <Card title = '2nd half, 4:12' note = 'An example.'>
        <Rows rows = {[{ label: 'Your team', value: '64' }, { label: 'Their team', value: '61' }]} />
      </Card>
    ),
    ({ color }) => (
      <Card title = 'Who was ahead?' note = '2026 national championship. Michigan above the line, Connecticut below.'><LeadLine color = {color} /></Card>
    ),
  ],
  bracket: [
    () => (
      <Card title = 'The four 1 seeds' note = 'December 28, 2026.'>
        <Rows rows = {[{ label: 'Houston', value: '12-1' }, { label: 'Arizona', value: '11-2' }, { label: 'Illinois', value: '11-1' }, { label: 'LSU', value: '13-0' }]} />
      </Card>
    ),
    () => (
      <Card title = 'First four out' note = 'December 28, 2026.'>
        <Rows rows = {[{ label: 'George Washington', value: '12-2' }, { label: 'Georgia', value: '10-3' }, { label: 'Iowa', value: '9-4' }, { label: 'South Carolina', value: '11-2' }]} />
      </Card>
    ),
    ({ color }) => (
      <Card title = 'Teams in' note = 'December 28, 2026.'>
        <Bars
          color = {color}
          bars = {[
            { label: 'Big 12', value: '11', share: 1 },
            { label: 'SEC', value: '10', share: 10 / 11 },
            { label: 'ACC', value: '9', share: 9 / 11 },
            { label: 'Big Ten', value: '8', share: 8 / 11 },
          ]}
        />
      </Card>
    ),
    () => (
      <Card title = 'Has done the most' note = 'Wins more than a bubble team would have. December 28, 2026.'>
        <Rows
          rows = {[
            { label: 'Houston', value: '+4.0', tone: 'good' },
            { label: 'Indiana', value: '+3.7', tone: 'good' },
            { label: 'Arizona', value: '+3.5', tone: 'good' },
          ]}
        />
      </Card>
    ),
  ],
  fantasy: [
    () => (
      <Card title = 'Ready in a minute'>
        <Rows rows = {[{ lead: '1', label: 'Start a league' }, { lead: '2', label: 'Invite your friends' }, { lead: '3', label: 'Play all season' }]} />
      </Card>
    ),
    () => <Card title = 'Your survivor run' note = 'An example.'><Survived /></Card>,
    () => (
      <Card title = 'Your roster' note = 'An example.'>
        <Rows rows = {[{ lead: '1', label: 'Your first choice' }, { lead: '2', label: 'The one your friend wanted' }, { lead: '3', label: 'The one nobody saw coming' }]} />
      </Card>
    ),
    () => (
      <Card title = 'Standings' note = 'An example.'>
        <Rows rows = {[{ lead: '1', label: 'You' }, { lead: '2', label: 'Your brother' }, { lead: '3', label: 'Your boss' }]} />
      </Card>
    ),
  ],
};

const LeadLine = ({ color }: { color: string }) => {
  const theme = useTheme();

  return <Line values = {LEAD} color = {theme.info.main} below = {color} />;
};

const Survived = () => {
  const theme = useTheme();

  return (
    <div>
      {['Round 1: Duke', 'Round 2: Houston', 'Round 3: Purdue'].map((label) => (
        <div key = {label} style = {{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0px' }}>
          <CheckIcon style = {{ fontSize: 22, color: theme.success.main }} />
          <Typography type = 'body1'>{label}</Typography>
        </div>
      ))}
    </div>
  );
};

/** 0 is the picture beside the headline. 1 to 3 go with the points, in order. */
const Art = ({ slug, index }: { slug: FeatureSlug; index: number }) => {
  const theme = useTheme();
  const Contents = art[slug][index];

  return <Contents color = {getFeatureColor(theme, slug)} />;
};

export default Art;

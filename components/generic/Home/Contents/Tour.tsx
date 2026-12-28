'use client';

import { useState } from 'react';

import { Tab, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';

import Api from './Tour/Api';
import Assistants from './Tour/Assistants';
import Compare from './Tour/Compare';
import Projections from './Tour/Projections';
import Rankings from './Tour/Rankings';
import Schedules from './Tour/Schedules';
import Staff from './Tour/Staff';
import { getMaxWidth } from '../ContentsWrapper';


/**
 * The tools, one at a time.
 *
 * Laid out end to end these sections ran to seven thousand pixels, which put the price list far
 * enough down the page that nobody scrolling casually would ever reach it - and a landing page
 * that buries its own pricing is not doing its job however good the charts above it are.
 *
 * So the tour is a tab bar. Every tool is still named and one click away, which is the part that
 * matters for advertising them, but the page only ever spends the height of one.
 *
 * The closed ones are hidden rather than left out, so their copy and links are in the html a crawler
 * reads. It costs nothing to draw: a panel mounts its chart when it is seen, and a hidden one never is.
 *
 * Rankings leads because it is the product's centre of gravity and the one a visitor is most
 * likely to have come for. Staffs come next because nothing else on the page says those tools exist.
 */
const tabs = [
  { value: 'rankings', title: 'Rankings', short: 'Rankings' },
  { value: 'staff', title: 'For staffs', short: 'Staffs' },
  { value: 'projections', title: 'Projections', short: 'Projections' },
  { value: 'compare', title: 'Compare', short: 'Compare' },
  { value: 'schedules', title: 'Teams & schedules', short: 'Teams' },
  { value: 'api', title: 'API', short: 'API' },
  { value: 'ai', title: 'AI assistants', short: 'AI' },
];

const Tour = ({ path }: { path: string }) => {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const [selected, setSelected] = useState(tabs[0].value);

  // the long titles say more, and are worth the room whenever there is room to spend
  const narrow = width > 0 && width < 760;

  const sections: {[value: string]: React.JSX.Element} = {
    rankings: <Rankings path = {path} />,
    staff: <Staff />,
    projections: <Projections path = {path} />,
    compare: <Compare path = {path} />,
    schedules: <Schedules path = {path} />,
    api: <Api />,
    ai: <Assistants />,
  };

  return (
    <div style = {{ width: '100%', maxWidth: getMaxWidth(), margin: '0px auto', padding: '24px 8px 0px 8px' }}>
      <Typography type = 'h5' style = {{ textAlign: 'center', color: theme.text.primary, margin: '0px 0px 4px 0px' }}>
        Advanced statistical tools
      </Typography>
      <Typography type = 'body2' style = {{ textAlign: 'center', color: theme.text.secondary, margin: '0px 0px 12px 0px' }}>
        Choose one. Every chart below is the one the live page draws, on numbers from a real season.
      </Typography>

      <div style = {{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', borderBottom: `1px solid ${theme.grey[theme.mode === 'dark' ? 800 : 300]}` }}>
        {tabs.map((tab) => (
          <Tab
            key = {tab.value}
            title = {narrow ? tab.short : tab.title}
            value = {tab.value}
            selected = {tab.value === selected}
            onClick = {() => { setSelected(tab.value); }}
          />
        ))}
      </div>

      {tabs.map((tab) => <div key = {tab.value} hidden = {tab.value !== selected}>{sections[tab.value]}</div>)}
    </div>
  );
};

export default Tour;

'use client';

import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import Members from './Members';
import Invites from './Invites';
import Entries from './Entries';
import Ranking from './Ranking';
import Comments from './Comments';
import MyEntries from './MyEntries';
import LeagueManagement from './LeagueManagement';
import DraftOrBracketCountdown from './DraftOrBracketCountdown';
import HowItWorks from './HowItWorks';
import Anchor from '../../Anchor';
import { FANTASY_ANCHOR } from '../../anchors';
import { useAppSelector } from '@/redux/hooks';
import FantasyGroup from '@/components/helpers/FantasyGroup';
import Rosters from './Rosters';
import SurvivorStatus from './SurvivorStatus';
import Picks from './Picks';
import useOpenRound from './useOpenRound';
import Winner from './Winner';
import { Dates } from '@esmalley/ts-utils';
import { Columns, LinearProgress, useTheme } from '@esmalley/react-material-ui';



/**
 * The main wrapper div for all the contents
 */
const Contents = ({ children }): React.JSX.Element => {
  return (
    <div style = {{ padding: 5 }}>
      {children}
    </div>
  );
};


const ClientSkeleton = () => {
  const theme = useTheme();
  const paddingTop = 0;

  const heightToRemove = paddingTop + footerNavigationHeight + headerBarHeight + 84;
  return (
    <Contents>
      <div style = {{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: `calc(100vh - ${heightToRemove}px)`,
      }}>
        <LinearProgress color = {theme.secondary.main} containerStyle={{ width: '50%' }} />
      </div>
    </Contents>
  );
};

const Client = () => {
  const fantasy_group = useAppSelector((state) => state.fantasyGroupReducer.fantasy_group);

  const fantasyHelper = new FantasyGroup({ fantasy_group });
  const round = useOpenRound();

  const started = fantasy_group.started || (!!fantasy_group.start_date && Dates.parse(fantasy_group.start_date, true) < new Date());
  return (
    <Contents>
      {fantasy_group.finished ? <Winner /> : ''}
      <div style = {{ marginBottom: 20 }}>
        <HowItWorks />
      </div>
      <Columns numberOfColumns={2} style = {{ marginBottom: 20 }}>
        <Anchor id = {FANTASY_ANCHOR.entries}><MyEntries /></Anchor>
        {started ? <Ranking /> : <DraftOrBracketCountdown round = {round} />}
      </Columns>
      {
        fantasyHelper.isDraft() && started ?
          <Anchor id = {FANTASY_ANCHOR.rosters} style = {{ marginBottom: 20 }}><Rosters /></Anchor>
          : ''
      }
      {
        fantasyHelper.isSurvivor() ?
          <>
            <div style = {{ marginBottom: 20 }}><SurvivorStatus round = {round} /></div>
            <div style = {{ marginBottom: 20 }}><Picks /></div>
          </>
          : ''
      }
      <div style = {{ marginBottom: 20 }}>
        <LeagueManagement />
      </div>
      <Columns numberOfColumns={2} style = {{ marginBottom: 20 }}>
        <Members />
        <Invites />
      </Columns>
      <Columns numberOfColumns={2}>
        <Entries />
        <Comments />
      </Columns>
    </Contents>
  );
};

export { Client, ClientSkeleton };

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import { getNavHeaderHeight } from '../../NavBar';
import { useClientAPI } from '@/components/clientAPI';
import MyGroups from './MyGroups';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/fantasy-slice';
import Hero from './Hero';
import ModeGuide from './ModeGuide';
import FeaturedPools from './FeaturedPools';
import LeagueList from './LeagueList';
import useAccountGate from './useAccountGate';
import PendingInvites from '../../PendingInvites';
import FantasyHome, { FantasyHomeData } from '@/components/helpers/FantasyHome';
import Organization from '@/components/helpers/Organization';
import { Button, LinearProgress, Typography, useTheme } from '@esmalley/react-material-ui';


type Data = FantasyHomeData & {
  seasons?: number[];
  error?: string;
};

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
  const paddingTop = getNavHeaderHeight();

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
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const division_id = useAppSelector((state) => state.organizationReducer.division_id);
  const current_season = useAppSelector((state) => state.organizationReducer.season);
  const selected_season = useAppSelector((state) => state.fantasyReducer.season);
  const session_id = useAppSelector((state) => state.userReducer.session_id);
  const dispatch = useAppDispatch();
  const { gate, modal } = useAccountGate();

  // the picker only holds a season once it has been changed, so fall back to the sport current one
  const season = selected_season ?? current_season;

  const [loaded, setLoaded] = useState(false);
  const [data, setData] = useState<Data | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const requesting = useRef(false);

  const loadHome = useCallback(() => {
    if (requesting.current) {
      return;
    }
    requesting.current = true;
    setLoadFailed(false);

    useClientAPI({
      class: 'fantasy_group',
      function: 'loadHome',
      arguments: {
        organization_id,
        division_id,
        season,
      },
    }).then((fantasyData: Data) => {
      requesting.current = false;
      setLoaded(true);

      if (!fantasyData || fantasyData.error) {
        setData(null);
        setLoadFailed(true);
        return;
      }

      setData(fantasyData);

      // drives the season picker in the NavBar, which has no loadHome of its own
      if (fantasyData.seasons) {
        dispatch(setDataKey({ key: 'seasons', value: fantasyData.seasons }));
      }
    }).catch((err) => {
      console.log(err);
      requesting.current = false;
      setLoaded(true);
      setLoadFailed(true);
    });
  }, [organization_id, division_id, season, session_id, dispatch]);

  // Fetching in the render body double-fetched and, worse, never refetched when the sport or the
  // season changed - navigating from cfb to cbb kept the first sport's leagues on screen.
  useEffect(() => {
    setLoaded(false);
    setData(null);
    loadHome();
  }, [loadHome]);

  if (loadFailed) {
    return (
      <Contents>
        <div style = {{ maxWidth: 1200, margin: 'auto', textAlign: 'center' }}>
          <Typography type = 'h5'>Could not load leagues</Typography>
          <Typography type = 'body1'>Check your connection and try again.</Typography>
          <Button title = 'Retry' value = 'retry' onClick = {() => loadHome()} />
        </div>
      </Contents>
    );
  }

  if (!loaded) {
    return <ClientSkeleton />;
  }

  const fantasyHome = new FantasyHome({ data, organization_id });
  const modes = fantasyHome.getModes();
  const hasLeague = fantasyHome.hasAnyLeague();
  const showMode = modes.length > 1;

  return (
    <Contents>
      <div style = {{ maxWidth: 1200, margin: 'auto' }}>
        <Hero sportName = {Organization.getSportText({ organization_id })} modes = {modes} gate = {gate} />
        <PendingInvites organization_id = {organization_id} style = {{ marginBottom: 20 }} />
        {hasLeague ? <MyGroups fantasy_groups = {fantasyHome.getMyGroups()} getEntryCount = {(id) => fantasyHome.getEntryCount(id)} /> : null}
        {/* keyed so the guide resets to the short version once a first league is joined */}
        <ModeGuide key = {hasLeague ? 'member' : 'newcomer'} modes = {modes} defaultExpanded = {!hasLeague} />
        <FeaturedPools rows = {fantasyHome.getOfficialRows()} gate = {gate} showMode = {showMode} />
        <LeagueList fantasyHome = {fantasyHome} gate = {gate} />
      </div>
      {modal}
    </Contents>
  );
};

export { Client, ClientSkeleton };

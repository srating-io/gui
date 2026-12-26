'use client';

import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import Title from './Title';
import DraftBoard from './DraftBoard';
import DraftZone from './DraftZone';
import Loader from '@/components/generic/Ranking/Contents/Loader';
import MyPicks from './MyPicks';
import PrePicks from './PrePicks';
import { useNavigation } from '@/components/hooks/useNavigation';
import { setDataKey } from '@/redux/features/fantasy_group-slice';
import { Button, Columns, LinearProgress, Tabs, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';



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

const Client = ({ fantasy_group_id, rankingGrant, rankingCareerActiveGrant }) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const fantasy_group = useAppSelector((state) => state.fantasyGroupReducer.fantasy_group);
  const subview = useAppSelector((state) => state.fantasyGroupReducer.subview);
  const { width } = useWindowDimensions();

  const isPrePicks = subview === 'pre_picks';

  const getTopTabs = () => {
    const handleSubview = (value: string) => dispatch(setDataKey({ key: 'subview', value }));

    // a phone shows the board and the zone one at a time, anything wider fits both under one tab
    const isNarrow = width <= 475;

    const tabs = isNarrow ? [
      { value: 'draft_board', label: 'Draft board' },
      { value: 'draft_zone', label: 'Draft zone' },
      { value: 'pre_picks', label: 'Pre-picks' },
    ] : [
      { value: 'draft_board', label: 'Draft' },
      { value: 'pre_picks', label: 'Pre-draft picks' },
    ];

    const selected = isNarrow || isPrePicks ? subview : 'draft_board';

    return <Tabs options = {tabs} value = {selected} onChange = {handleSubview} ariaLabel = 'Draft views' style = {{ justifyContent: 'safe center' }} />;
  };

  const getPrePicks = () => {
    return (
      <>
        <Title />
        <PrePicks />
      </>
    );
  };

  const getContents = () => {
    if (fantasy_group.drafted) {
      return (
        <>
          <Title />
          <div style = {{ textAlign: 'center' }}>
            <Button value = 'view-league' title = 'View league' onClick = {() => navigation.fantasyGroupView({ view: 'home' })} buttonStyle={{ backgroundColor: theme.info[theme.mode] }} />
          </div>
          <Columns>
            <MyPicks />
            <DraftBoard />
          </Columns>
        </>
      );
    }

    return (
      <>
        {
          fantasy_group &&
          fantasy_group.fantasy_group_id ?
          <>
            <Loader organization_id={fantasy_group.organization_id} division_id={fantasy_group.division_id} season = {fantasy_group.season} view = 'player' career={0} career_active={0} grant={rankingGrant} />
            {/* Both load up front, so flipping the stat toggle never waits on a fetch. */}
            <Loader organization_id={fantasy_group.organization_id} division_id={fantasy_group.division_id} season = {fantasy_group.season} view = 'player' career={0} career_active={1} grant={rankingCareerActiveGrant} />
          </>
            : ''
        }
        {getTopTabs()}
        {isPrePicks ? getPrePicks() : getDraftLayout()}
      </>
    );
  };

  const getDraftLayout = () => {
    return (
      <>
        {
          width <= 475 ?
            <>
              <Title />
              {
                subview === 'draft_board' &&
                <Columns>
                  <MyPicks />
                  <DraftBoard />
                </Columns>
              }
              {
                subview === 'draft_zone' && <DraftZone />
              }
            </>
            :
            <>
              <Title />
              <Columns>
                <MyPicks />
                <DraftBoard />
              </Columns>
              <DraftZone />
            </>
        }
      </>
    );
  };


  return (
    <Contents>
      {getContents()}
    </Contents>
  );
};

export { Client, ClientSkeleton };

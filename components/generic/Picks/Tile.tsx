'use client';

import { memo } from 'react';
import HelperGame from '@/components/helpers/Game';
import useDisplayTimeZone from '@/components/hooks/useDisplayTimeZone';
import Url from '@/components/helpers/Url';
import Indicator from '@/components/generic/Indicator';
import Pin from '@/components/generic/Pin';
import ScoreBox from '@/components/generic/Game/ScoreBox';
import { SideSwatch } from '@/components/generic/Game/WinBar';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { updateGameSort } from '@/redux/features/favorite-slice';
import { useScrollContext } from '@/contexts/scrollContext';
import Rank from './Tile/Rank';
import PredictionLine from './Tile/PredictionLine';
import StatLine from './Tile/StatLine';
import Analysis from './Tile/Analysis';
import Organization from '@/components/helpers/Organization';
import { setDataKey } from '@/redux/features/picks-slice';
import { useNavigation } from '@/components/hooks/useNavigation';
import { Button, Paper, Skeleton, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';


/**
* Get the loading skeletons for the picks stats
*/
export const getSkeleton = (numberOfSkeletons: number): React.JSX.Element[] => {
  const skeletons: React.JSX.Element[] = [];

  for (let i = 0; i < numberOfSkeletons; i++) {
    skeletons.push(<Skeleton key = {i} animation="pulse" style = {{
      width: '100%', maxWidth, height: '30px', margin: '10px 0px',
    }} />);
  }

  return skeletons;
};

export const maxWidth = 750;

const Tile = ({ game: pageGame }) => {
  // the page's copy is cached, the score, clock and predictions come in here
  const row = useAppSelector((state) => state.picksReducer.picks[pageGame.game_id]);
  const game = { ...pageGame, ...row };

  const navigation = useNavigation();
  const theme = useTheme();
  const timeZone = useDisplayTimeZone();

  const scrollRef = useScrollContext();
  const { width } = useWindowDimensions();
  const dispatch = useAppDispatch();

  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const conferences = useAppSelector((state) => state.dictionaryReducer.conference);
  const hideOdds = useAppSelector((state) => state.displayReducer.hideOdds);

  const path = Organization.getPath({ organizations, organization_id: game.organization_id });

  const Game = new HelperGame({
    game,
  });

  const isStarted = Game.isInProgress() || Game.isFinal();

  const handleMatchup = (e) => {
    if (
      scrollRef &&
      scrollRef.current
    ) {
      dispatch(setDataKey({ key: 'scrollTop', value: scrollRef.current.scrollTop }));
    }
    dispatch(updateGameSort(null));
    navigation.game(Url.game({ sport: path, game }));
  };


  /**
   * Get game start time line with pin button
   * @return {Object} div container
   */
  const getTime = () => {
    const network: React.JSX.Element[] = [];

    if (!Game.isFinal() && Game.getNetwork()) {
      network.push(<Typography key = {Game.getNetwork()} style = {{ marginLeft: '5px', color: theme.text.secondary }} type = 'overline'>{Game.getNetwork()}</Typography>);
    }
    return (
      <div style = {{ display: 'flex', justifyContent: 'space-between' }}>
        <div><Typography style = {{ color: (Game.isInProgress() ? theme.info.dark : theme.text.secondary) }} type = 'overline'>{Game.getTime(timeZone)}</Typography>{network}</div>
        <Pin game_id = {game.game_id} />
      </div>
    );
  };

  const getIndicators = () => {
    const flexContainer = {
      display: 'flex',
      alignItems: 'left',
      margin: '0px 10px',
    };

    const indicators: React.JSX.Element[] = [];

    if (Game.isNeutralSite()) {
      indicators.push(
        <Indicator key = {'N'} title = {'Neutral site'} code = {'N'} color = {'#ffa726'} />,
      );
    }

    return (
      <div style = {flexContainer} >
        {indicators}
      </div>
    );
  };

  /**
   * Get the header line.
   * Ex: Purdue vs Indiana
   * @return {Object} div container
   */
  const getHeader = () => {
    const flexContainerStyle: React.CSSProperties = {
      display: 'flex',
      justifyContent: 'space-between',
      flexWrap: 'nowrap',
      width: '100%',
      maxWidth,
      alignItems: 'center',
    };


    const awayName = Game.getTeamName('away');
    const homeName = Game.getTeamName('home');

    const fontSize = width > 525 ? '1.1rem' : '1rem';
    // eslint-disable-next-line no-nested-ternary
    const maxWidthTypography = width <= 425 ? 140 : (width <= 375 ? 120 : 1000);


    // which part of the live bar is whose
    const isLive = Game.getLivePrediction() !== null;
    const sideStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 };

    return (
      <div style={flexContainerStyle}>
        <div style = {sideStyle}>
          {isLive ? <SideSwatch game = {game} side = 'away' /> : ''}
          <Typography type = 'h6' style = {{
            textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', fontSize, maxWidth: maxWidthTypography,
          }}>
            <Rank game={game} team_id={game.away_team_id} /> {awayName}
          </Typography>
        </div>
        <div style = {sideStyle}>
          <Typography type = 'h6' style = {{
            textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', fontSize, maxWidth: maxWidthTypography,
          }}>
            <Rank game={game} team_id={game.home_team_id} /> {homeName}
          </Typography>
          {isLive ? <SideSwatch game = {game} side = 'home' /> : ''}
        </div>
      </div>
    );
  };

  /**
   * Get the score, laid out like the rows under it
   * @return {Object} div container
   */
  const getScore = () => {
    return (
      <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '5px 0px' }}>
        <ScoreBox game = {game} side = 'away' />
        <Typography type = 'body2' style = {{ color: theme.info.light }}>{Game.isFinal() ? 'Final score' : 'Score'}</Typography>
        <ScoreBox game = {game} side = 'home' />
      </div>
    );
  };

  /**
   * Get the secondary header, contains conference
   * @return {Object} div container
   */
  const getSecondaryHeader = () => {
    const containerStyle = {
      display: 'flex',
      justifyContent: 'space-between',
      width: '100%',
      maxWidth,
      alignItems: 'center',
    };
    return (
      <div style={containerStyle}>
        <Typography type = 'overline' style = {{
          textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: (width < 525 ? 100 : 200), color: theme.text.secondary,
        }}>{Game.getTeamConference('away', conferences)}</Typography>
        <Typography type = 'overline' style = {{
          textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: (width < 525 ? 100 : 200), color: theme.text.secondary,
        }}>{Game.getTeamConference('home', conferences)}</Typography>
      </div>
    );
  };

  /**
   * Get the ML, spread and over / under lines
   * @return {Object} div container
   */
  const getOdds = () => {
    const containerStyle = {
      display: 'flex',
      justifyContent: 'left',
      width: '100%',
      maxWidth,
      alignItems: 'center',
    };

    let label = 'Market';
    let line = [Game.getPreML('away'), Game.getPreML('home')];
    let spread = [Game.getPreSpread('away'), Game.getPreSpread('home')];
    let total = [Game.getPreOver(), Game.getPreUnder()];

    if (Game.isInProgress()) {
      label = 'Pre-game market';

      // both sides, the rule the analysis above follows
      if (Game.getLiveML('away') !== '-' && Game.getLiveML('home') !== '-') {
        label = 'Live market';
        line = [Game.getLiveML('away'), Game.getLiveML('home')];
        spread = [Game.getLiveSpread('away'), Game.getLiveSpread('home')];
        total = [Game.getLiveOver(), Game.getLiveUnder()];
      }
    }

    return (
      <div>
        <div style={containerStyle}>
          <Typography style = {{ display: 'block', lineHeight: '20px', color: theme.text.secondary }} type = 'overline'>{label} line: {line.join(' / ')}</Typography>
        </div>
        <div style={containerStyle}>
          <Typography style = {{ display: 'block', lineHeight: '20px', color: theme.text.secondary }} type = 'overline'>{label} spread: {spread.join(' / ')}</Typography>
        </div>
        <div style={containerStyle}>
          <Typography style = {{ display: 'block', lineHeight: '20px', color: theme.text.secondary }} type = 'overline'>{label} total: {total.join(' / ')}</Typography>
        </div>
      </div>
    );
  };


  return (
    <Paper style = {{ width: '100%', maxWidth, margin: '10px 0px' }}>
      {getIndicators()}
      <div style = {{ padding: '10px' }}>
        {getTime()}
        {getHeader()}
        {getSecondaryHeader()}
        {isStarted ? getScore() : ''}
        <PredictionLine game = {game} />
        <StatLine game = {game} />
        <Analysis game = {game} />
        {hideOdds !== 1 ? getOdds() : ''}
        <div style = {{ textAlign: 'right' }}>
          <Button onClick = {handleMatchup} title = {'Full matchup'} value={'full-matchup'} ink />
        </div>
      </div>
    </Paper>
  );
};


// the list draws again when a game starts or ends, and only that game's tile has to
export default memo(Tile);

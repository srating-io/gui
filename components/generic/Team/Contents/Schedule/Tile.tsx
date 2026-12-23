'use client';

import {
  useRef, ReactElement, RefObject,
} from 'react';

import HelperGame from '@/components/helpers/Game';
import useDisplayTimeZone from '@/components/hooks/useDisplayTimeZone';
import Url from '@/components/helpers/Url';

import Locked from '@/components/generic/Billing/Locked';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import LegendToggleIcon from '@esmalley/react-material-icons/LegendToggle';
import ContentPasteSearchIcon from '@esmalley/react-material-icons/ContentPasteSearch';
import { setDataKey, updateDataKey } from '@/redux/features/team-slice';
import { useScrollContext } from '@/contexts/scrollContext';
import Rank from './Tile/Rank';
import Record from './Tile/Record';
import Organization from '@/components/helpers/Organization';
import HelperGeneral from '@/components/helpers/General';
import Odds from '@/components/helpers/Odds';
import { Color, Dates } from '@esmalley/ts-utils';
import { useNavigation } from '@/components/hooks/useNavigation';
import { IconButton, Paper, Skeleton, Tooltip, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';
import { General, Team as TeamTypes } from '@srating-io/types';
import QuadTag from '@/components/generic/QuadTag';
import { ScheduleGameWithPrediction } from './Client';


const Tile = (
  {
    game,
    team,
    showPrediction = true,
    resumeGame = null,
  }:
  {
    game: ScheduleGameWithPrediction;
    team: General.Team;
    showPrediction?: boolean;
    /** The game's sRating quadrant, college basketball only. */
    resumeGame?: TeamTypes.ResumeGame | null;
  },
) => {
  const myRef: RefObject<HTMLDivElement | null> = useRef(null);
  const navigation = useNavigation();
  const theme = useTheme();
  const timeZone = useDisplayTimeZone();
  // const [scrolled, setScrolled] = useState(false);

  const dispatch = useAppDispatch();
  const isLoadingPredictions = useAppSelector((state) => state.teamReducer.schedulePredictionsLoading);
  const visibleScheduleDifferentials = useAppSelector((state) => state.teamReducer.visibleScheduleDifferentials);
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const path = Organization.getPath({ organizations, organization_id: game.organization_id });

  const isScheduleDiffVisible = visibleScheduleDifferentials.indexOf(game.game_id) > -1;


  const scrollRef = useScrollContext();

  const { width } = useWindowDimensions();


  const won = (
    game.home_score !== null && game.away_score !== null &&
    game.home_score > game.away_score &&
    game.home_team_id === team.team_id
  ) || (
    game.home_score !== null && game.away_score !== null &&
    game.home_score < game.away_score &&
    game.away_team_id === team.team_id
  );
  const otherSide = game.home_team_id === team.team_id ? 'away' : 'home';

  const bestColor = HelperGeneral.getBestColor();
  const worstColor = HelperGeneral.getWorstColor();

  const Game = new HelperGame({
    game,
  });


  const containerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 40,
    // 'scrollMarginTop': '200px', // todo doesnt seem to work for games in Nov.
  };

  let textBackgroundColor = theme.info.light;
  if (game.status === 'final') {
    textBackgroundColor = (won ? theme.success.light : theme.error.light);
  } else if (game.status !== 'pre') {
    textBackgroundColor = theme.warning.light;
  }

  const titleStyle = {
    margin: '0px 10px',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
  };

  const getGameHref = () => {
    return Url.game({ sport: path, game });
  };

  const handleGameClick = (e) => {
    e.preventDefault();
    if (
      scrollRef &&
      scrollRef.current
    ) {
      dispatch(setDataKey({ key: 'scrollTop', value: scrollRef.current.scrollTop }));
    }

    navigation.game(getGameHref());
  };

  // the scouting report is college basketball only
  const canScout = game.organization_id === Organization.getCBBID() && !Game.isFinal() && !Game.isInProgress();

  const handleScoutClick = (e) => {
    e.stopPropagation();
    if (scrollRef && scrollRef.current) {
      dispatch(setDataKey({ key: 'scrollTop', value: scrollRef.current.scrollTop }));
    }

    navigation.game(Url.scouting({ sport: path, game, team_id: team.team_id }));
  };

  const getTeamHref = (team_id) => {
    return Url.team({ sport: path, team: game.teams[team_id], season: game.season });
  };

  const handleTeamClick = (e, team_id) => {
    e.preventDefault();
    if (
      scrollRef &&
      scrollRef.current
    ) {
      dispatch(setDataKey({ key: 'scrollTop', value: scrollRef.current.scrollTop }));
    }

    navigation.team(getTeamHref(team_id));
  };

  // todo???
  // useEffect(() => {
  //   if (!scrolled && props.scroll && myRef && myRef.current) {
  //     myRef.current.scrollIntoView();
  //     setScrolled(true);
  //   }
  // });

  let scoreLineText: string | ReactElement = Game.getTime(timeZone);

  if (Game.isFinal()) {
    const leftScore = (game.home_score || 0) > (game.away_score || 0) ? (game.home_score || 0) : (game.away_score || 0);
    const rightScore = (game.home_score || 0) > (game.away_score || 0) ? (game.away_score || 0) : (game.home_score || 0);
    scoreLineText = <div><span style = {{ color: textBackgroundColor }}>{(won ? 'W ' : 'L ')}</span>{`${leftScore}-${rightScore}`}</div>;
  } else if (Game.isInProgress()) {
    scoreLineText = <span style = {{ color: textBackgroundColor }}>Live</span>;
  }

  const predictionContainer: React.JSX.Element[] = [];

  const winPercentage = Odds.getWinPercentage(game.prediction, game.home_team_id === team.team_id);

  if (isLoadingPredictions) {
    predictionContainer.push(<Skeleton style = {{ width: '100%', height: '100%' }} key = {1} />);
  } else if (winPercentage === null) {
    predictionContainer.push(<Locked key = {1} iconFontSize = {(width < 475 ? '18px' : '20px')} />);
  } else {
    predictionContainer.push(<Typography key = {'win_percent'} type = 'caption' style = {{ color: Color.lerpColor(worstColor, bestColor, winPercentage / 100) }}>{winPercentage}%</Typography>);
  }

  const neutralStyle: React.CSSProperties = {
    fontSize: '10px',
    padding: '3px',
    minWidth: '18px',
    textAlign: 'center',
    borderRadius: '5px',
    backgroundColor: '#ffa726',
    color: Color.getTextColor(theme.text.primary, '#ffa726'),
  };

  let gameLocationText: string | React.JSX.Element = (game.home_team_id === team.team_id ? 'vs' : '@');
  if (game.neutral_site) {
    gameLocationText = <Tooltip position = 'top' text = {'Neutral site'}><span style = {neutralStyle}>N</span></Tooltip>;
  }

  return (
    <div style = {{ display: 'flex', margin: '5px 0px', justifyContent: 'space-between' }}>
      <div style = {{ display: 'flex' }}>
        <Paper elevation={2} style = {{
          display: 'flex', width: (width <= 475 ? 40 : 75), marginRight: 5, alignContent: 'center', justifyContent: 'center', alignItems: 'center', cursor: 'pointer',
        }} onClick={handleGameClick}>
          <Typography type = 'caption' style = {{ color: textBackgroundColor }}>
            <a style = {{ cursor: 'pointer', color: textBackgroundColor }} onClick={handleGameClick} href = {getGameHref()}>{Dates.format(`${game.start_date.split('T')[0]} 12:00:00`, (width <= 475 ? 'jS' : 'D jS'))}</a>
          </Typography>
        </Paper>
      </div>
      <Paper elevation={2} style = {{ width: '100%', overflow: 'hidden' }}>
        <div ref = {myRef} style = {containerStyle}>
          <div style = {{ display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
            <div style = {{ marginLeft: '10px', display: 'flex', justifyContent: 'center', alignItems: 'baseline', overflow: 'hidden' /* 'flexWrap': 'nowrap' */ }}>
              <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
                {gameLocationText}
              </Typography>
              <Typography style = {titleStyle} type = {'body2'}>
                <Rank game={game} team_id={game[`${otherSide}_team_id`]} /> <a style = {{ cursor: 'pointer', color: theme.link.primary }} onClick={(e) => { handleTeamClick(e, game[`${otherSide}_team_id`]); }} href = {getTeamHref(game[`${otherSide}_team_id`])}>{Game.getTeamName(otherSide)}</a>
                {width > 375 ? <Record game={game} team_id={game[`${otherSide}_team_id`]} /> : ''}
                <QuadTag game = {resumeGame} style = {{ marginLeft: 6 }} />
              </Typography>
            </div>
          </div>
          {
            Game.isFinal() ?
            <div style = {{ lineHeight: 'initial' }}>
              <Tooltip text = {'Toggle historical chart'} position="top">
                <IconButton
                  value = 'differential-button'
                  onClick = {() => dispatch(updateDataKey({ key: 'visibleScheduleDifferentials', value: game.game_id }))}
                  icon = {<LegendToggleIcon style = {{ fontSize: (width < 475 ? '22px' : '24px') }} color = {isScheduleDiffVisible ? 'success' : 'primary'} />}
                />
              </Tooltip>
            </div>
              : ''
          }
          {
            canScout ?
            <div style = {{ lineHeight: 'initial' }}>
              <Tooltip text = {'Scouting report'} position="top">
                <IconButton
                  value = 'scout-button'
                  onClick = {handleScoutClick}
                  icon = {<ContentPasteSearchIcon style = {{ fontSize: (width < 475 ? '22px' : '24px') }} color = 'primary' />}
                />
              </Tooltip>
            </div>
              : ''
          }
        </div>
      </Paper>
      {
        showPrediction && (
          <div style = {{ display: 'flex' }}>
            <Paper elevation={2} style = {{
              display: 'flex', width: 75, marginLeft: 5, alignContent: 'center', justifyContent: 'center', alignItems: 'center', cursor: 'pointer',
            }} onClick={handleGameClick}>
              <Typography type = 'caption'><a style = {{ cursor: 'pointer', color: theme.link.primary }} onClick={handleGameClick} href = {getGameHref()}>{scoreLineText}</a></Typography>
            </Paper>
            <Tooltip position = 'top' text={'Predicted win %'}>
              <Paper elevation={2} style = {{
                display: 'flex', width: 50, marginLeft: 5, alignContent: 'center', justifyContent: 'center', alignItems: 'center',
              }}>
                {predictionContainer}
              </Paper>
            </Tooltip>
          </div>
        )
      }
    </div>
  );
};

export default Tile;

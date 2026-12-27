'use client';

import Game from '@/components/helpers/Game';
import Team from '@/components/helpers/Team';
import Url from '@/components/helpers/Url';
import { useNavigation } from '@/components/hooks/useNavigation';
import { useEffect, useRef, useState } from 'react';
import { Style } from '@esmalley/ts-utils';
import { IconButton, Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import QueryStatsIcon from '@esmalley/react-material-icons/QueryStats';
import { useBracket } from './context';
import SlotTeam from './SlotTeam';

const slot_height = 100;
const slot_width = 170;
const slot_margin = 8;

const Connector = ({ isRightSide = false, width }: { isRightSide?: boolean; width: number; }) => {
  const theme = useTheme();

  return (
    <div
      className = {Style.getStyleClassName({
        position: 'absolute',
        top: '50%',
        [isRightSide ? 'left' : 'right']: '-10px', // Pull it out to meet the parent
        width,
        height: '1px',
        backgroundColor: theme.grey[400],
      })}
    />
  );
};

export const Winner = ({ team_id }: { team_id: string; }) => {
  const theme = useTheme();
  const { teams } = useBracket();

  return (
    <div style = {{ display: 'flex', justifyContent: 'center', marginTop: 20, border: `2px solid ${theme.orange[500]}`, borderRadius: 5 }}>
      <Typography type = 'h5'>{new Team({ team: teams[team_id] }).getName()}</Typography>
    </div>
  );
};

/**
 * One matchup, and unless told otherwise every matchup that feeds it, back to `firstRound`.
 */
const Slot = (
  { fantasy_bracket_slot_id, isRightSide = false, showFeeders = true, firstRound = 1, isLargeScreen = true }:
  {
    fantasy_bracket_slot_id: string | null | undefined;
    /** drawn right to left */
    isRightSide?: boolean;
    showFeeders?: boolean;
    firstRound?: number;
    isLargeScreen?: boolean;
  },
) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { fantasy_bracket_slots, games, path, canOpenGames, quadrants } = useBracket();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [heightConnector, setHeightConnector] = useState(0);

  useEffect(() => {
    if (containerRef.current) {
      setHeightConnector(containerRef.current.clientHeight);
    }
  }, [containerRef.current]);

  const borderColor = theme.grey[400];

  if (!fantasy_bracket_slot_id || !fantasy_bracket_slots[fantasy_bracket_slot_id]) {
    return <div style={{ width: 140, height: 60 }} />;
  }

  const fantasy_bracket_slot = fantasy_bracket_slots[fantasy_bracket_slot_id];
  const { game_id, round, region, slot, picked_winner_team_id } = fantasy_bracket_slot;
  const { actual_first_team_id, actual_second_team_id, picked_first_team_id, picked_second_team_id } = fantasy_bracket_slot;

  const game = (game_id && games[game_id]) || null;
  const gameHelper = new Game({ game });
  const canNavigateToGame = !!(game && canOpenGames);
  const hasFeeders = showFeeders && round > firstRound;
  const outer = isRightSide ? 'left' : 'right';
  const marginProp = isRightSide ? 'marginLeft' : 'marginRight';

  const isLower = slot % 2 === 0 || (!isLargeScreen && round === 4 && [quadrants.bottomLeft, quadrants.bottomRight].includes(region));

  const getMatchup = (): (() => void) | null => {
    if (canNavigateToGame) {
      return null;
    }

    if (game_id) {
      return () => navigation.game(Url.game({ sport: path, slug: game_id }));
    }

    const [home_team_id, away_team_id] = picked_first_team_id && picked_second_team_id ?
      [picked_first_team_id, picked_second_team_id] :
      [actual_first_team_id, actual_second_team_id];

    if (!home_team_id || !away_team_id) {
      return null;
    }

    return () => navigation.compare(`/${path}/compare?home_team_id=${home_team_id}&away_team_id=${away_team_id}&view=team&neutral_site=true`);
  };

  const openMatchup = getMatchup();

  const getFeeder = (id: string) => (
    <Slot fantasy_bracket_slot_id = {id} isRightSide = {isRightSide} firstRound = {firstRound} isLargeScreen = {isLargeScreen} />
  );

  return (
    <div ref = {containerRef} style={{ display: 'flex', alignItems: 'center', flexDirection: isRightSide ? 'row-reverse' : 'row' }}>
      {hasFeeders ?
        <>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', [marginProp]: 8 }}>
            <div style={{ marginBottom: slot_margin }}>{getFeeder(fantasy_bracket_slot.first_parent_fantasy_bracket_slot_id)}</div>
            <div style={{ marginTop: slot_margin }}>{getFeeder(fantasy_bracket_slot.second_parent_fantasy_bracket_slot_id)}</div>
          </div>
          <div style={{ position: 'relative', height: '100%', width: '10px', [marginProp]: 8 }}>
            <Connector isRightSide={isRightSide} width={18} />
          </div>
        </>
        : ''}

      <Paper
        style={{
          minWidth: slot_width,
          maxWidth: slot_width,
          height: slot_height,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          padding: '8px',
          cursor: (canNavigateToGame ? 'pointer' : 'initial'),
        }}
        onClick={() => {
          if (canNavigateToGame) {
            navigation.game(Url.game({ sport: path, slug: game_id }));
          }
        }}
        hover = {canNavigateToGame}
      >
        <div
          className = {Style.getStyleClassName({
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          })}
        >
          <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography type = 'caption' style={{ color: theme.info.main }}>{(game_id ? `${gameHelper.getNetwork() || ''} ${gameHelper.getStartDatetime('n/j g:i a')}` : 'TBD')}</Typography>
            {openMatchup ? <div><IconButton icon = {<QueryStatsIcon style = {{ fontSize: 18 }} />} value = 'view-matchup' onClick = {openMatchup} /></div> : ''}
          </div>
          <SlotTeam fantasy_bracket_slot = {fantasy_bracket_slot} side = 'first' canNavigateToGame = {canNavigateToGame} />
          <SlotTeam fantasy_bracket_slot = {fantasy_bracket_slot} side = 'second' canNavigateToGame = {canNavigateToGame} />
        </div>

        {(round < 4 || !isLargeScreen) && fantasy_bracket_slot.child_fantasy_bracket_slot_id ?
          <>
            {/* Horizontal Stub connecting to Next Round */}
            <div
              className = {Style.getStyleClassName({
                position: 'absolute',
                [outer]: -10,
                top: '50%',
                width: '10px',
                height: '1px',
                backgroundColor: borderColor,
              })}
            />
            {/* Vertical stub to connect */}
            <div
              className = {Style.getStyleClassName({
                position: 'absolute',
                [isLower ? 'bottom' : 'top']: '50%',
                [outer]: -10,
                width: '1px',
                height: heightConnector / 2 + slot_margin,
                backgroundColor: borderColor,
              })}
            />
          </>
          : ''}
      </Paper>

      {round === 6 && picked_winner_team_id && !isLargeScreen ? <div style = {{ marginLeft: 10 }}><Winner team_id = {picked_winner_team_id} /></div> : ''}
    </div>
  );
};

export default Slot;

'use client';

import { Fragment } from 'react';
import Team from '@/components/helpers/Team';
import { SLOT_SEEDS } from '@/lib/bracket/order';
import { Style } from '@esmalley/ts-utils';
import { Typography, useTheme } from '@esmalley/react-material-ui';
import CancelIcon from '@esmalley/react-material-icons/Cancel';
import CheckCircleOutlineIcon from '@esmalley/react-material-icons/CheckCircleOutline';
import RadioButtonUncheckedIcon from '@esmalley/react-material-icons/RadioButtonUnchecked';
import { Fantasy } from '@srating-io/types';
import { getGameWinner, getLine, useBracket } from './context';
import TeamLink from './TeamLink';

/** Which of the slot's two teams: the winner of its first parent, or of its second. */
type Side = 'first' | 'second';

const SlotTeam = (
  { fantasy_bracket_slot, side, canNavigateToGame }:
  { fantasy_bracket_slot: Fantasy.FantasyBracketSlot; side: Side; canNavigateToGame: boolean; },
) => {
  const theme = useTheme();
  const { teams, games, canSelect, onSelect, isProjection, getTeamHref, getRecord } = useBracket();
  const { line_x_team_ids, team_id_x_seed, team_id_x_eliminated } = useBracket();

  const { round, region, slot, picked_winner_team_id, third_team_id } = fantasy_bracket_slot;
  const game = (fantasy_bracket_slot.game_id && games[fantasy_bracket_slot.game_id]) || null;
  const actual_team_id = fantasy_bracket_slot[`actual_${side}_team_id`];
  const picked_team_id = fantasy_bracket_slot[`picked_${side}_team_id`];

  const getTeamIDs = (): string[] => {
    if (actual_team_id) {
      return side === 'second' && third_team_id ? [actual_team_id, third_team_id] : [actual_team_id];
    }

    if (picked_team_id) {
      return [picked_team_id];
    }

    // still waiting on a play-in, so both of its teams
    return round === 1 ? line_x_team_ids[getLine(region, SLOT_SEEDS[slot - 1][side === 'first' ? 0 : 1])] || [] : [];
  };

  const team_ids = getTeamIDs();
  const can = canSelect(fantasy_bracket_slot) && team_ids.length > 0;
  const text: React.CSSProperties = { overflow: 'hidden', textOverflow: 'ellipsis' };
  const half: React.CSSProperties = { flex: 1, minWidth: 0, whiteSpace: 'nowrap' };

  const getName = (team_id: string): string => (team_id in teams ? new Team({ team: teams[team_id] }).getName() : 'Unknown');

  // two full names do not fit on one line
  const getLineName = (team_id: string): string => (team_ids.length > 1 && team_id in teams ? new Team({ team: teams[team_id] }).getNameShort() : getName(team_id));

  const getSeed = (team_id: string) => <sup style = {{ marginRight: 5, fontSize: 10 }}>{team_id_x_seed[team_id]}</sup>;

  const getTeam = () => {
    if (!team_ids.length) {
      // nobody is projected past round 1, and 60 cards saying so is only noise
      return <Typography type = 'body2'>{isProjection ? '\u00a0' : 'TBD'}</Typography>;
    }

    const [team_id] = team_ids;
    const isOut = team_id_x_eliminated[team_id] && team_id !== fantasy_bracket_slot.actual_first_team_id && team_id !== fantasy_bracket_slot.actual_second_team_id;

    return (
      <Typography type = 'body2' style = {isOut ? { ...text, textDecoration: 'line-through', color: theme.error.main } : text}>
        {getSeed(team_id)}
        {team_ids.map((id, i) => (
          <Fragment key = {id}>
            {i ? ' / ' : ''}<TeamLink href = {getTeamHref?.(id)} title = {getName(id)}>{getLineName(id)}</TeamLink>
          </Fragment>
        ))}
      </Typography>
    );
  };

  const getPickIcon = () => {
    if (!picked_winner_team_id || picked_winner_team_id !== (actual_team_id || picked_team_id)) {
      return null;
    }

    const winner = getGameWinner(game);

    if (!winner) {
      return <RadioButtonUncheckedIcon style = {{ color: theme.purple[500], fontSize: 20 }} />;
    }

    return winner === picked_winner_team_id ?
      <CheckCircleOutlineIcon style = {{ color: theme.success.main, fontSize: 20 }} /> :
      <CancelIcon style = {{ color: theme.error.main, fontSize: 20 }} />;
  };

  const getScore = (): number => {
    if (game && actual_team_id === game.home_team_id) {
      return game.home_score || 0;
    }

    return (game && actual_team_id === game.away_team_id && game.away_score) || 0;
  };

  const pickIcon = getPickIcon();

  return (
    <div
      className = {Style.getStyleClassName({
        display: 'flex',
        justifyContent: getRecord ? 'flex-start' : 'space-between',
        alignItems: 'center',
        cursor: ((can || canNavigateToGame) ? 'pointer' : 'initial'),
        border: '2px solid transparent',
        borderRadius: '5px',
        padding: '0px 2.5px',
        ...(can ? { '&:hover': { backgroundColor: theme.action.hover, border: `2px solid ${theme.purple[500]}` } } : {}),
      })}
      onClick = {() => {
        if (can) {
          onSelect(fantasy_bracket_slot, team_ids[0]);
        }
      }}
    >
      {/* only as wide as the name when a record follows it */}
      <div style = {getRecord ? { ...half, flex: '0 1 auto' } : half}>
        {getTeam()}
      </div>
      {actual_team_id && picked_team_id && actual_team_id !== picked_team_id ?
        <div style = {half}>
          <Typography type = 'body2' style = {{ ...text, color: theme.error.main, textDecoration: 'line-through', fontSize: 12 }}>
            {getSeed(picked_team_id)}{getName(picked_team_id)}
          </Typography>
        </div>
        : ''}
      {getRecord && team_ids.length === 1 ?
        <Typography type = 'caption' style = {{ marginLeft: 5, flexShrink: 0, color: theme.text.secondary }}>{getRecord(team_ids[0])}</Typography>
        : ''}
      {pickIcon ? <div style = {{ display: 'flex', alignItems: 'center', width: 20, flexShrink: 0 }}>{pickIcon}</div> : ''}
      {game && game.status !== 'pre' ? <div style = {{ width: 20, textAlign: 'center', flexShrink: 0 }}><div>{getScore()}</div></div> : ''}
    </div>
  );
};

export default SlotTeam;

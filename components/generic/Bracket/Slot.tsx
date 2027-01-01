'use client';

import Game from '@/components/helpers/Game';
import Team from '@/components/helpers/Team';
import Url from '@/components/helpers/Url';
import { useNavigation } from '@/components/hooks/useNavigation';
import { Style } from '@esmalley/ts-utils';
import { IconButton, Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import QueryStatsIcon from '@esmalley/react-material-icons/QueryStats';
import { useBracket } from './context';
import SlotTeam from './SlotTeam';

const slot_height = 88;

/** Without the line for the date. */
const slot_height_projection = 64;

const slot_margin = 8;

/** The variable is set by the wide view, where 8 columns have to share the screen. */
const slot_width = 'var(--bracket-slot-width, 170px)';

/** A projection has teams in round 1 only, so its cards take the room the empty ones do not need. */
export const projection_first_width = 215;
const projection_empty_width = 'var(--bracket-slot-width, 110px)';

export const getSlotWidth = (round: number, isProjection = false): string | number => {
  if (!isProjection) {
    return slot_width;
  }

  return round === 1 ? projection_first_width : projection_empty_width;
};

/** Between one round's cards and the next, where the lines are drawn. */
export const column_gap = 26;

/** How far into the gap the line down the side of two feeders runs. */
const line_offset = 10;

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
  { fantasy_bracket_slot_id, isRightSide = false, showFeeders = true, firstRound = 1, showWinner = false }:
  {
    fantasy_bracket_slot_id: string | null | undefined;
    /** drawn right to left */
    isRightSide?: boolean;
    showFeeders?: boolean;
    firstRound?: number;
    /** the picked champion beside the championship */
    showWinner?: boolean;
  },
) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { fantasy_bracket_slots, games, path, canOpenGames, isProjection } = useBracket();

  if (!fantasy_bracket_slot_id || !fantasy_bracket_slots[fantasy_bracket_slot_id]) {
    return <div style={{ width: 140, height: 60 }} />;
  }

  const fantasy_bracket_slot = fantasy_bracket_slots[fantasy_bracket_slot_id];
  const { game_id, round, picked_winner_team_id } = fantasy_bracket_slot;
  const { actual_first_team_id, actual_second_team_id, picked_first_team_id, picked_second_team_id } = fantasy_bracket_slot;

  const game = (game_id && games[game_id]) || null;
  const gameHelper = new Game({ game });
  const canNavigateToGame = !!(game && canOpenGames);
  const hasFeeders = showFeeders && round > firstRound;
  const width = getSlotWidth(round, isProjection);
  const outer = isRightSide ? 'left' : 'right';
  const inner = isRightSide ? 'right' : 'left';
  const line: React.CSSProperties = { position: 'absolute', backgroundColor: theme.grey[400] };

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
  const compareButton = openMatchup ? (
    <IconButton icon = {<QueryStatsIcon style = {{ fontSize: 18 }} />} value = 'view-matchup' aria-label = 'Compare these teams' containerStyle = {{ width: 24, height: 24 }} onClick = {openMatchup} />
  ) : null;

  // a stub out of the feeder's card, then down (or up) its side to the middle of the pair
  const getFeeder = (id: string, isTop: boolean) => (
    <div style = {{ position: 'relative', [isTop ? 'marginBottom' : 'marginTop']: slot_margin }}>
      <Slot fantasy_bracket_slot_id = {id} isRightSide = {isRightSide} firstRound = {firstRound} />
      <div style = {{ ...line, [outer]: -line_offset, top: '50%', width: line_offset, height: 1 }} />
      <div style = {{ ...line, [outer]: -line_offset, [isTop ? 'top' : 'bottom']: '50%', [isTop ? 'bottom' : 'top']: -slot_margin, width: 1 }} />
    </div>
  );

  return (
    <div style={{ display: 'flex', alignItems: 'center', flexDirection: isRightSide ? 'row-reverse' : 'row' }}>
      {hasFeeders ?
        <>
          <div>
            {getFeeder(fantasy_bracket_slot.first_parent_fantasy_bracket_slot_id, true)}
            {getFeeder(fantasy_bracket_slot.second_parent_fantasy_bracket_slot_id, false)}
          </div>
          <div style = {{ position: 'relative', alignSelf: 'stretch', width: column_gap, flexShrink: 0 }}>
            <div style = {{ ...line, [inner]: line_offset, [outer]: 0, top: '50%', height: 1 }} />
          </div>
        </>
        : ''}

      <Paper
        style={{
          minWidth: width,
          maxWidth: width,
          height: isProjection ? slot_height_projection : slot_height,
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          padding: '4px 6px',
          // nobody in it yet
          opacity: isProjection && round > 1 ? 0.5 : 1,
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
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          })}
        >
          {!isProjection ?
            <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 24 }}>
              <Typography type = 'caption' style={{ color: theme.info.main }}>{(game_id ? `${gameHelper.getNetwork() || ''} ${gameHelper.getStartDatetime('n/j g:i a')}` : 'TBD')}</Typography>
              {compareButton}
            </div>
            : ''}
          <SlotTeam fantasy_bracket_slot = {fantasy_bracket_slot} side = 'first' canNavigateToGame = {canNavigateToGame} />
          <SlotTeam fantasy_bracket_slot = {fantasy_bracket_slot} side = 'second' canNavigateToGame = {canNavigateToGame} />
        </div>
        {isProjection ? compareButton : ''}
      </Paper>

      {showWinner && picked_winner_team_id ? <div style = {{ marginLeft: 10 }}><Winner team_id = {picked_winner_team_id} /></div> : ''}
    </div>
  );
};

export default Slot;

'use client';

import React, { memo, useCallback, useState } from 'react';
import {
  Button, Paper, Skeleton, Typography, useTheme, useWindowDimensions,
} from '@esmalley/react-material-ui';
import { Color, Dates, Style } from '@esmalley/ts-utils';
import CheckCircleIcon from '@esmalley/react-material-icons/CheckCircle';
import ExpandLessIcon from '@esmalley/react-material-icons/ExpandLess';
import ExpandMoreIcon from '@esmalley/react-material-icons/ExpandMore';
import { useNavigation } from '@/components/hooks/useNavigation';
import Url from '@/components/helpers/Url';
import Locked from '@/components/generic/Billing/Locked';
import General from '@/components/helpers/General';
import { getEdgeTier } from '@/components/helpers/FantasySlate';
import { getBreakPoint } from '@/components/generic/DateBar';
import {
  FutureValue, GameGroup, SlateRow, SlateTeamSummary, getRank,
} from './rows';

/** Games shown per group before "Show all", which keeps a 300 game slate light. */
const GROUP_PREVIEW = 10;

/** Under this both names no longer fit on one line, so the opponent moves beneath the team. */
const STACK_WIDTH = 900;

const ellipsis: React.CSSProperties = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

/** Rank, name and record on one line, the way the team schedule prints an opponent. */
export const RankedName = (
  {
    name,
    summary,
    rankKey,
    numberOfTeams,
  }:
  {
    name: string;
    summary: SlateTeamSummary | null;
    rankKey: string;
    numberOfTeams: number;
  },
) => {
  const theme = useTheme();
  const rank = getRank(summary, rankKey);
  const hasRecord = summary && summary.wins !== null && summary.losses !== null;

  return (
    <>
      {
        rank ? (
          <sup style = {{ fontSize: 11, lineHeight: 0, fontWeight: 700, marginRight: 4, color: Color.lerpColor(General.getBestColor(), General.getWorstColor(), Math.min(rank / numberOfTeams, 1)) }}>
            {rank}
          </sup>
        ) : ''
      }
      {name}
      {
        hasRecord ? (
          <Typography type = 'overline' style = {{ color: theme.text.secondary, display: 'inline', marginLeft: 5, lineHeight: 'initial' }}>
            {`(${summary.wins}-${summary.losses})`}
          </Typography>
        ) : ''
      }
    </>
  );
};

export const EdgeCell = ({ eloGap, barsOnly = false }: { eloGap: number | null; barsOnly?: boolean }) => {
  const theme = useTheme();
  const tier = getEdgeTier(eloGap);

  if (!tier) {
    return <Typography type = 'caption' style = {{ color: theme.text.secondary }}>-</Typography>;
  }

  const color = Color.lerpColor(General.getWorstColor(), General.getBestColor(), tier.strength / 4);
  const empty = theme.mode === 'light' ? theme.grey[300] : theme.grey[700];

  return (
    <div style = {{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
      <div style = {{ display: 'flex', gap: 2 }}>
        {[1, 2, 3, 4].map((bar) => (
          <div
            key = {bar}
            style = {{
              width: 5,
              height: 12,
              borderRadius: 1,
              backgroundColor: bar <= tier.strength ? color : empty,
            }}
          />
        ))}
      </div>
      {barsOnly ? '' : <Typography type = 'caption' style = {{ color }}>{tier.label}</Typography>}
    </div>
  );
};

/**
 * A subscriber's win probability, or the lock a free entry sees in its place. `byProbability` says
 * whether the slate carried any at all, since a null on one game alone only means no projection yet.
 */
export const WinCell = ({ row, byProbability }: { row: SlateRow; byProbability: boolean }) => {
  const theme = useTheme();

  if (!byProbability) {
    return <Locked iconFontSize = '18px' />;
  }

  if (row.winProbability === null) {
    return <Typography type = 'caption' style = {{ color: theme.text.secondary }}>-</Typography>;
  }

  return (
    <Typography type = 'caption' style = {{ color: Color.lerpColor(General.getWorstColor(), General.getBestColor(), row.winProbability) }}>
      {`${Math.round(row.winProbability * 100)}%`}
    </Typography>
  );
};

/** Outlined once chosen, in the text color so it reads on the chosen row's green. */
export const PickButton = (
  { row, chosen, disabled, named = false, onToggle }:
  {
    row: SlateRow;
    chosen: boolean;
    disabled: boolean;
    /** says which team it takes and fills its space, for where both sides are offered together */
    named?: boolean;
    onToggle: (row: SlateRow) => void;
  },
) => {
  const theme = useTheme();

  // the library default is 100 by 40, wider than the column and as tall as the row
  const buttonStyle: React.CSSProperties = named ? { width: '100%', minWidth: 0, height: 40, padding: '0px 6px', lineHeight: 1.15 } : { minWidth: 64, height: 28, fontSize: 13 };

  if (chosen) {
    buttonStyle.color = theme.text.primary;
  }

  return (
    <Button
      value = {row.team_id}
      title = {chosen ? 'Chosen' : `Pick${named ? ` ${row.teamName}` : ''}`}
      ink = {!chosen && !named}
      outline = {chosen}
      disabled = {disabled}
      buttonStyle = {buttonStyle}
      containerStyle = {named ? { width: '100%' } : {}}
      onClick = {() => {
        // the click is bound to the button's wrapper, which a disabled button does not silence
        if (!disabled) {
          onToggle(row);
        }
      }}
    />
  );
};

const MatchupButton = ({ row }: { row: SlateRow }) => {
  const navigation = useNavigation();

  const handleClick = () => {
    navigation.game(Url.game({ organization_id: row.game.organization_id, game: row.game }));
  };

  return <Button value = 'matchup' title = 'See matchup' ink buttonStyle = {{ height: 28, fontSize: 13 }} onClick = {handleClick} />;
};

/** What picking this team now would give up later in the league. */
const LaterText = ({ value }: { value: FutureValue | null | undefined }) => {
  const theme = useTheme();

  if (value === undefined) {
    return <Skeleton style = {{ width: 120, height: 14, backgroundColor: theme.grey[500] }} />;
  }

  const games = value ? value.games : 0;
  const favored = value ? value.favored : 0;

  return (
    <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
      {games ? `Favored in ${favored} of ${games} later game${games === 1 ? '' : 's'}` : 'No later games'}
    </Typography>
  );
};

type ListProps = {
  selectedKey: string | null;
  sending: boolean;
  locked: boolean;
  byProbability: boolean;
  /** null while it loads, false when it could not be had */
  team_id_x_future_value: {[team_id: string]: FutureValue} | null | false;
  rankKey: string;
  numberOfTeams: number;
  onToggle: (row: SlateRow) => void;
};

/** One side of an opened game: its numbers, and the button that takes it. */
const Side = (
  {
    row, selectedKey, sending, locked, byProbability, team_id_x_future_value, rankKey, numberOfTeams, onToggle,
  }:
  ListProps & { row: SlateRow },
) => {
  const theme = useTheme();
  const chosen = row.key === selectedKey;
  const spent = row.used && !chosen;

  let place = row.atHome ? 'Home' : 'Away';

  if (+row.game.neutral_site === 1) {
    place = 'Neutral';
  }

  return (
    <div style = {{ display: 'flex', flexDirection: 'column', flex: '1 1 0px', minWidth: 0, opacity: spent ? 0.6 : 1 }}>
      <Typography type = 'body2' style = {{ ...ellipsis, fontWeight: 600 }}>
        <RankedName name = {row.teamName} summary = {row.summary} rankKey = {rankKey} numberOfTeams = {numberOfTeams} />
      </Typography>
      <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{spent ? 'Already used' : place}</Typography>
      <div style = {{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, minHeight: 24, margin: '2px 0px 8px 0px' }}>
        <EdgeCell eloGap = {row.eloGap} />
        <WinCell row = {row} byProbability = {byProbability} />
        {
          team_id_x_future_value !== false
            ? <LaterText value = {team_id_x_future_value ? (team_id_x_future_value[row.team_id] || null) : undefined} />
            : ''
        }
      </div>
      {/* pushed down, so the two buttons line up when one side's text runs longer */}
      <div style = {{ marginTop: 'auto' }}>
        <PickButton row = {row} chosen = {chosen} disabled = {locked || sending || row.started || spent} named onToggle = {onToggle} />
      </div>
    </div>
  );
};

/**
 * A game the way the team schedule prints one. Opening it is all a click does, since a row naming
 * two teams cannot say which one a click would pick.
 *
 * Memoized, since a day can list over a hundred: its props only change for the game acted on.
 */
const Game = memo((
  {
    itemKey, lead, sides, open, compact, stacked, onOpen, ...props
  }:
  ListProps & {
    itemKey: string;
    lead: SlateRow;
    sides: SlateRow[];
    open: boolean;
    compact: boolean;
    stacked: boolean;
    onOpen: (itemKey: string) => void;
  },
) => {
  const theme = useTheme();
  const { selectedKey, byProbability, rankKey, numberOfTeams } = props;

  // the pick goes first once there is one, so a closed row still says which side was taken
  const chosen = sides.find((row) => row.key === selectedKey) || null;
  const row = chosen || lead;

  const boxStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    flexShrink: 0,
    lineHeight: 'initial',
  };

  // the schedule's card color, which is a Paper at elevation 2, with some green in it
  const cardColor = theme.mode === 'light' ? '#fff' : Color.lerpColor(theme.background.main, theme.grey[400], 2 / 24);
  const tint = chosen ? { backgroundColor: Color.lerpColor(cardColor, theme.success.main, 0.16) } : {};
  // a click anywhere on the row opens it, so all of its boxes light up together; an overlay, so a
  // picked game keeps its green
  const rowStyle = {
    display: 'flex',
    gap: 5,
    minHeight: stacked ? 48 : 40,
    cursor: 'pointer',
    '&:hover > div': {
      backgroundImage: `linear-gradient(${theme.action.hover}, ${theme.action.hover})`,
    },
  };
  // the lock opens its own dialog, whose clicks and keys would otherwise reach the row too
  const keepFromRow = byProbability ? undefined : (e: React.SyntheticEvent) => e.stopPropagation();
  const ExpandIcon = open ? ExpandLessIcon : ExpandMoreIcon;

  const team = (
    <div style = {{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}>
      <Typography type = 'body2' style = {ellipsis}>
        <RankedName name = {row.teamName} summary = {row.summary} rankKey = {rankKey} numberOfTeams = {numberOfTeams} />
      </Typography>
      {/* after the name, so both teams' names still start on the same line */}
      {chosen ? <CheckCircleIcon style = {{ flexShrink: 0, fontSize: 16, color: theme.success.main }} /> : ''}
    </div>
  );

  const opponent = (
    <Typography type = {stacked ? 'caption' : 'body2'} style = {{ ...ellipsis, display: 'block', color: theme.text.secondary }}>
      <Typography type = 'caption' style = {{ display: 'inline', color: theme.text.secondary, marginRight: 6 }}>{row.atHome ? 'vs' : '@'}</Typography>
      <RankedName name = {row.opponentName} summary = {row.opponentSummary} rankKey = {rankKey} numberOfTeams = {numberOfTeams} />
    </Typography>
  );

  return (
    <div style = {{ margin: '5px 0px' }}>
      <div
        role = 'button'
        tabIndex = {0}
        aria-expanded = {open}
        className = {Style.getStyleClassName(rowStyle)}
        onClick = {() => onOpen(itemKey)}
        onKeyDown = {(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(itemKey);
          }
        }}
      >
        <Paper elevation = {2} style = {{ ...boxStyle, width: compact ? 62 : 75 }}>
          <Typography type = 'caption' style = {{ color: row.started ? theme.text.secondary : theme.info.light, whiteSpace: 'nowrap' }}>
            {row.started ? 'Started' : Dates.format(Dates.parse(row.game.start_datetime, true), 'g:i a')}
          </Typography>
        </Paper>
        <Paper elevation = {2} style = {{ ...tint, display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0, padding: '0px 6px 0px 10px' }}>
          <div style = {{ display: stacked ? 'block' : 'flex', alignItems: 'baseline', gap: 8, flex: 1, minWidth: 0 }}>
            {team}
            {opponent}
          </div>
          {compact ? '' : <div style = {{ flexShrink: 0, width: 90 }}><EdgeCell eloGap = {row.eloGap} /></div>}
          <ExpandIcon style = {{ flexShrink: 0, fontSize: 22, color: theme.text.secondary }} />
        </Paper>
        <Paper elevation = {2} style = {{ ...boxStyle, width: 50 }}>
          <div onClick = {keepFromRow} onKeyDown = {keepFromRow}><WinCell row = {row} byProbability = {byProbability} /></div>
          {compact ? <EdgeCell eloGap = {row.eloGap} barsOnly /> : ''}
        </Paper>
      </div>
      {
        open ? (
          <Paper elevation = {2} style = {{ marginTop: 2, padding: '6px 10px 10px 10px' }}>
            <div style = {{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
                {Dates.format(Dates.parse(row.game.start_datetime, true), 'D, M jS @ g:i a')}
              </Typography>
              <MatchupButton row = {row} />
            </div>
            <div style = {{ display: 'flex', gap: compact ? 10 : 16 }}>
              {sides.map((side) => <Side key = {side.key} row = {side} {...props} />)}
            </div>
          </Paper>
        ) : ''
      }
    </div>
  );
});

Game.displayName = 'Game';

const SlateGames = ({ groups, ...props }: ListProps & { groups: GameGroup[] }) => {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const [expanded, setExpanded] = useState<{[key: string]: boolean}>({});
  // several can be open at once, since closing one above would move the list under a finger
  const [open, setOpen] = useState<{[key: string]: boolean}>({});

  const handleOpen = useCallback((key: string) => setOpen((prev) => ({ ...prev, [key]: !prev[key] })), []);

  if (!groups.length) {
    return (
      <Typography type = 'body1' style = {{ color: theme.text.secondary, padding: 16 }}>
        No games match these filters.
      </Typography>
    );
  }

  return (
    <div>
      {groups.map((group) => {
        const showAll = !!expanded[group.key];
        let visible = showAll ? group.games : group.games.slice(0, GROUP_PREVIEW);

        // the choice stays in view even when it ranks below the preview
        const chosen = group.games.find((row) => row.sides.some((side) => side.key === props.selectedKey));

        if (chosen && !visible.includes(chosen)) {
          visible = [...visible, chosen];
        }

        return (
          <div key = {group.key} style = {{ marginBottom: 16 }}>
            <Typography type = 'subtitle1' style = {{ margin: '10px 5px 4px 5px', color: theme.text.secondary }}>
              {`${group.label} · ${group.games.length} game${group.games.length === 1 ? '' : 's'}`}
            </Typography>
            {visible.map((slateGame) => {
              const key = `${group.key}-${slateGame.game_id}`;
              const isOpen = !!open[key];

              return (
                <Game
                  key = {key}
                  {...props}
                  itemKey = {key}
                  lead = {slateGame.lead}
                  sides = {slateGame.sides}
                  open = {isOpen}
                  compact = {width < getBreakPoint()}
                  stacked = {width < STACK_WIDTH}
                  // only what this game shows, so a pick elsewhere leaves it alone
                  selectedKey = {slateGame === chosen ? props.selectedKey : null}
                  sending = {isOpen && props.sending}
                  onOpen = {handleOpen}
                />
              );
            })}
            {
              group.games.length > GROUP_PREVIEW ? (
                <div style = {{ textAlign: 'center', marginTop: 4 }}>
                  <Button
                    value = {group.key}
                    title = {showAll ? 'Show fewer' : `Show all ${group.games.length}`}
                    ink
                    onClick = {() => setExpanded((prev) => ({ ...prev, [group.key]: !showAll }))}
                  />
                </div>
              ) : ''
            }
          </div>
        );
      })}
    </div>
  );
};

export default SlateGames;

'use client';

import React, { useState } from 'react';
import {
  Button, IconButton, Skeleton, Table, Tbody, Td, Thead, Tooltip, Tr, Typography, useTheme, useWindowDimensions,
} from '@esmalley/react-material-ui';
import { Color, Dates } from '@esmalley/ts-utils';
import CompareArrowsIcon from '@esmalley/react-material-icons/CompareArrows';
import { useNavigation } from '@/components/hooks/useNavigation';
import Url from '@/components/helpers/Url';
import Locked from '@/components/generic/Billing/Locked';
import General from '@/components/helpers/General';
import { getEdgeTier } from '@/components/helpers/FantasySlate';
import { getBreakPoint } from '@/components/generic/DateBar';
import {
  FutureValue, RowGroup, SlateRow, SlateTeamSummary, getRank,
} from './rows';

/** Rows shown per group before "Show all", which keeps a 300 game slate's table light. */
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
    showRecord = true,
  }:
  {
    name: string;
    summary: SlateTeamSummary | null;
    rankKey: string;
    numberOfTeams: number;
    showRecord?: boolean;
  },
) => {
  const theme = useTheme();
  const rank = getRank(summary, rankKey);
  const hasRecord = showRecord && summary && summary.wins !== null && summary.losses !== null;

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
  { row, chosen, disabled, compact = false, onToggle }:
  { row: SlateRow; chosen: boolean; disabled: boolean; compact?: boolean; onToggle: (row: SlateRow) => void },
) => {
  const theme = useTheme();

  // the library default is 100 by 40, wider than the column and as tall as the row
  const buttonStyle: React.CSSProperties = { minWidth: compact ? 54 : 64, height: 28, fontSize: 13, ...(compact ? { padding: '0px 4px' } : {}) };

  if (chosen) {
    buttonStyle.color = theme.text.primary;
  }

  return (
    <Button
      value = {row.team_id}
      title = {chosen ? 'Chosen' : 'Pick'}
      ink = {!chosen}
      outline = {chosen}
      disabled = {disabled}
      buttonStyle = {buttonStyle}
      onClick = {(e) => {
        // the row toggles too, so stop this click from toggling twice
        e.stopPropagation();

        // the click is bound to the button's wrapper, which a disabled button does not silence
        if (!disabled) {
          onToggle(row);
        }
      }}
    />
  );
};

/** Opens the game's page. The row around it picks, so its click never reaches the row. */
export const MatchupButton = ({ row, compact = false }: { row: SlateRow; compact?: boolean }) => {
  const theme = useTheme();
  const navigation = useNavigation();

  const handleClick = (e: React.SyntheticEvent) => {
    e.stopPropagation();

    navigation.game(Url.game({ organization_id: row.game.organization_id, game: row.game }));
  };

  if (compact) {
    return (
      <IconButton
        value = 'matchup'
        aria-label = 'Open matchup'
        icon = {<CompareArrowsIcon style = {{ fontSize: 20, color: theme.link.primary }} />}
        onClick = {handleClick}
      />
    );
  }

  return <Button value = 'matchup' title = 'Matchup' ink buttonStyle = {{ minWidth: 76, height: 28, fontSize: 13 }} onClick = {handleClick} />;
};

const LaterCell = ({ value }: { value: FutureValue | null | undefined }) => {
  const theme = useTheme();

  if (value === undefined) {
    return <Skeleton style = {{ width: 32, height: 14, display: 'inline-block', backgroundColor: theme.grey[500] }} />;
  }

  const games = value ? value.games : 0;
  const favored = value ? value.favored : 0;

  return (
    <Tooltip text = {`${games} more game${games === 1 ? '' : 's'} in this league, favored in ${favored}`}>
      <span><Typography type = 'caption'>{`${favored}/${games}`}</Typography></span>
    </Tooltip>
  );
};

type Column = {
  id: string;
  label: string;
  /** fixed, so columns line up from one day's table to the next; the matchup takes the rest */
  width?: number;
  center?: boolean;
};

const SlateTable = (
  {
    groups,
    selectedKey,
    sending,
    locked,
    byProbability,
    team_id_x_future_value,
    rankKey,
    numberOfTeams,
    onToggle,
  }:
  {
    groups: RowGroup[];
    selectedKey: string | null;
    sending: boolean;
    locked: boolean;
    byProbability: boolean;
    /** null while it loads, false when it could not be had */
    team_id_x_future_value: {[team_id: string]: FutureValue} | null | false;
    rankKey: string;
    numberOfTeams: number;
    onToggle: (row: SlateRow) => void;
  },
) => {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const [expanded, setExpanded] = useState<{[key: string]: boolean}>({});

  const compact = width < getBreakPoint();
  const stacked = width < STACK_WIDTH;
  const showRecord = width > 475;

  if (!groups.length) {
    return (
      <Typography type = 'body1' style = {{ color: theme.text.secondary, padding: 16 }}>
        No teams match these filters.
      </Typography>
    );
  }

  const columns: Column[] = [
    // beside the team it takes, since across from the opponent it read as picking the game
    { id: 'pick', label: '', width: compact ? 62 : 88, center: true },
    { id: 'team', label: 'Team to win' },
  ];

  if (!stacked) {
    columns.push({ id: 'time', label: 'Time', width: 80 });
  }

  if (compact) {
    // one over the other, which leaves a phone's width to the names
    columns.push({ id: 'chance', label: 'Win %', width: 46, center: true });
  } else {
    columns.push({ id: 'edge', label: 'Edge', width: 96 });
    columns.push({ id: 'win', label: 'Win %', width: 56, center: true });
  }

  if (!compact && team_id_x_future_value !== false) {
    columns.push({ id: 'later', label: 'Later', width: 60, center: true });
  }

  columns.push({ id: 'matchup', label: '', width: compact ? 40 : 92, center: true });

  const headerColor = theme.mode === 'light' ? theme.info.light : theme.info.dark;

  // the schedule's cards, which are a Paper at elevation 2
  const cardColor = theme.mode === 'light' ? '#fff' : Color.lerpColor(theme.background.main, theme.grey[400], 2 / 24);
  const chosenColor = Color.lerpColor(cardColor, theme.success.main, 0.16);

  // a row cannot be rounded itself, so its end cells are
  const rounded = (index: number): React.CSSProperties => ({
    borderTopLeftRadius: index === 0 ? 4 : 0,
    borderBottomLeftRadius: index === 0 ? 4 : 0,
    borderTopRightRadius: index === columns.length - 1 ? 4 : 0,
    borderBottomRightRadius: index === columns.length - 1 ? 4 : 0,
  });

  const renderCell = (column: Column, row: SlateRow, chosen: boolean, disabled: boolean) => {
    const time = Dates.format(Dates.parse(row.game.start_datetime, true), 'g:i a');

    const opponent = (
      <>
        <Typography type = 'caption' style = {{ display: 'inline', color: theme.text.secondary, marginRight: 6 }}>{row.atHome ? 'vs' : '@'}</Typography>
        <RankedName name = {row.opponentName} summary = {row.opponentSummary} rankKey = {rankKey} numberOfTeams = {numberOfTeams} showRecord = {showRecord} />
      </>
    );

    if (column.id === 'team') {
      let note = row.started ? 'started' : '';

      if (row.used && !chosen) {
        note = 'used';
      }

      const team = (
        <Typography type = 'body2' style = {{ ...ellipsis, fontWeight: 600 }}>
          <RankedName name = {row.teamName} summary = {row.summary} rankKey = {rankKey} numberOfTeams = {numberOfTeams} showRecord = {showRecord} />
        </Typography>
      );

      if (stacked) {
        return (
          <>
            {team}
            <div style = {{ display: 'flex', color: theme.text.secondary }}>
              <Typography type = 'caption' style = {{ ...ellipsis, color: theme.text.secondary }}>{opponent}</Typography>
              <Typography type = 'caption' style = {{ flexShrink: 0, whiteSpace: 'pre', color: theme.text.secondary }}>{` · ${note || time}`}</Typography>
            </div>
          </>
        );
      }

      return (
        <div style = {{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          {team}
          <Typography type = 'body2' style = {{ ...ellipsis, color: theme.text.secondary }}>{opponent}</Typography>
          {note ? <Typography type = 'caption' style = {{ flexShrink: 0, color: theme.text.secondary }}>{note}</Typography> : ''}
        </div>
      );
    }

    if (column.id === 'time') {
      return <Typography type = 'caption' style = {{ color: theme.text.secondary, whiteSpace: 'nowrap' }}>{time}</Typography>;
    }

    if (column.id === 'edge') {
      return <EdgeCell eloGap = {row.eloGap} />;
    }

    if (column.id === 'chance') {
      return (
        <div style = {{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, lineHeight: 'initial' }}>
          <WinCell row = {row} byProbability = {byProbability} />
          <EdgeCell eloGap = {row.eloGap} barsOnly />
        </div>
      );
    }

    if (column.id === 'win') {
      return <WinCell row = {row} byProbability = {byProbability} />;
    }

    if (column.id === 'later') {
      return <LaterCell value = {team_id_x_future_value ? (team_id_x_future_value[row.team_id] || null) : undefined} />;
    }

    if (column.id === 'matchup') {
      return <MatchupButton row = {row} compact = {compact} />;
    }

    return <PickButton row = {row} chosen = {chosen} disabled = {disabled} compact = {compact} onToggle = {onToggle} />;
  };

  const renderRow = (row: SlateRow) => {
    const chosen = row.key === selectedKey;
    const disabled = locked || sending || row.started || (row.used && !chosen);

    return (
      <Tr
        key = {row.key}
        style = {{ opacity: row.used && !chosen ? 0.55 : 1, cursor: disabled ? 'initial' : 'pointer' }}
        onClick = {() => {
          if (!disabled) {
            onToggle(row);
          }
        }}
      >
        {columns.map((column, index) => (
          <Td
            key = {column.id}
            style = {{
              height: stacked ? 48 : 40,
              boxSizing: 'border-box',
              padding: '0px 5px',
              overflow: 'hidden',
              textAlign: column.center ? 'center' : 'left',
              backgroundColor: chosen ? chosenColor : cardColor,
              ...rounded(index),
            }}
          >
            {renderCell(column, row, chosen, disabled)}
          </Td>
        ))}
      </Tr>
    );
  };

  return (
    <div>
      {groups.map((group) => {
        const showAll = !!expanded[group.key];
        let visible = showAll ? group.rows : group.rows.slice(0, GROUP_PREVIEW);

        // the choice stays in view even when it ranks below the preview
        const chosen = group.rows.find((row) => row.key === selectedKey);

        if (!showAll && chosen && !visible.includes(chosen)) {
          visible = [...visible, chosen];
        }

        return (
          <div key = {group.key} style = {{ marginBottom: 16 }}>
            <Typography type = 'subtitle1' style = {{ margin: '10px 5px 4px 5px', color: theme.text.secondary }}>
              {`${group.label} · ${group.rows.length}`}
            </Typography>
            <Table
              style = {{ tableLayout: 'fixed', borderSpacing: '0px 5px' }}
              overlayStyle = {{ backgroundColor: theme.background.main }}
            >
              <Thead>
                <Tr>
                  {columns.map((column, index) => (
                    <Td
                      key = {column.id}
                      style = {{
                        padding: '4px 5px',
                        whiteSpace: 'nowrap',
                        backgroundColor: headerColor,
                        ...rounded(index),
                        textAlign: column.center ? 'center' : 'left',
                        ...(column.width ? { width: column.width } : {}),
                      }}
                    >
                      {column.label}
                    </Td>
                  ))}
                </Tr>
              </Thead>
              <Tbody>
                {visible.map(renderRow)}
              </Tbody>
            </Table>
            {
              group.rows.length > GROUP_PREVIEW ? (
                <div style = {{ textAlign: 'center', marginTop: 4 }}>
                  <Button
                    value = {group.key}
                    title = {showAll ? 'Show fewer' : `Show all ${group.rows.length}`}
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

export default SlateTable;

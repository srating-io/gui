'use client';

import React, { useState } from 'react';
import {
  Button, Skeleton, Table, Tbody, Td, Thead, Tooltip, Tr, Typography, useTheme, useWindowDimensions,
} from '@esmalley/react-material-ui';
import { Color, Dates, Objector } from '@esmalley/ts-utils';
import Locked from '@/components/generic/Billing/Locked';
import General from '@/components/helpers/General';
import { getEdgeTier } from '@/components/helpers/FantasySlate';
import { getBreakPoint } from '@/components/generic/DateBar';
import {
  FutureValue, RowGroup, SlateRow, SlateTeamSummary, getRank,
} from './rows';

/** Rows shown per group before "Show all", which keeps a 300 game slate's table light. */
const GROUP_PREVIEW = 10;

const formatRecord = (summary: SlateTeamSummary | null): string => {
  if (!summary || summary.wins === null || summary.losses === null) {
    return '';
  }

  return `${summary.wins}-${summary.losses}`;
};

export const RankedName = ({ name, summary, rankKey }: { name: string; summary: SlateTeamSummary | null; rankKey: string }) => {
  const theme = useTheme();
  const rank = getRank(summary, rankKey);

  return (
    <span>
      {rank !== null ? <Typography type = 'caption' style = {{ display: 'inline', color: theme.text.secondary, marginRight: 4 }}>{rank}</Typography> : ''}
      {name}
    </span>
  );
};

export const EdgeCell = ({ eloGap }: { eloGap: number | null }) => {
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
      <Typography type = 'caption' style = {{ color }}>{tier.label}</Typography>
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
    return <Locked iconFontSize = {null} />;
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

const LaterCell = ({ value }: { value: FutureValue | null | undefined }) => {
  const theme = useTheme();

  if (value === undefined) {
    return <Skeleton style = {{ width: 32, height: 14, backgroundColor: theme.grey[500] }} />;
  }

  const games = value ? value.games : 0;
  const favored = value ? value.favored : 0;

  return (
    <Tooltip text = {`${games} more game${games === 1 ? '' : 's'} in this league, favored in ${favored}`}>
      <span><Typography type = 'caption'>{`${favored}/${games}`}</Typography></span>
    </Tooltip>
  );
};

const SlateTable = (
  {
    groups,
    selectedTeamID,
    sending,
    locked,
    byProbability,
    team_id_x_future_value,
    rankKey,
    onToggle,
  }:
  {
    groups: RowGroup[];
    selectedTeamID: string | null;
    sending: boolean;
    locked: boolean;
    byProbability: boolean;
    /** null while it loads, false when it could not be had */
    team_id_x_future_value: {[team_id: string]: FutureValue} | null | false;
    rankKey: string;
    onToggle: (row: SlateRow) => void;
  },
) => {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const [expanded, setExpanded] = useState<{[key: string]: boolean}>({});

  const compact = width < getBreakPoint();
  const showLater = !compact && team_id_x_future_value !== false;

  if (!groups.length) {
    return (
      <Typography type = 'body1' style = {{ color: theme.text.secondary, padding: 16 }}>
        No teams match these filters.
      </Typography>
    );
  }

  const headStyle: React.CSSProperties = {
    padding: '4px 6px',
    whiteSpace: 'nowrap',
    backgroundColor: theme.mode === 'light' ? theme.grey[200] : theme.grey[900],
  };

  const heads = ['Team', 'Opponent', ...(compact ? [] : ['Time']), 'Edge', 'Win %', ...(showLater ? ['Later'] : []), ''];

  const renderRow = (row: SlateRow, index: number) => {
    const chosen = row.team_id === selectedTeamID;
    const disabled = locked || sending || row.started || (row.used && !chosen);

    let backgroundColor = index % 2 === 0 ? theme.grey[800] : theme.grey[900];

    if (theme.mode === 'light') {
      backgroundColor = index % 2 === 0 ? theme.grey[200] : theme.grey[300];
    }

    if (chosen) {
      backgroundColor = theme.mode === 'light' ? theme.success.light : theme.success.dark;
    }

    const time = Dates.format(Dates.parse(row.game.start_datetime, true), 'g:i a');
    let note = row.started ? 'started' : '';

    if (row.used && !chosen) {
      note = 'used';
    }

    const trStyle = Objector.extender(
      {},
      { backgroundColor, opacity: row.used && !chosen ? 0.55 : 1 },
      disabled ? {} : { '&:hover': { cursor: 'pointer' } },
    );

    return (
      <Tr key = {row.key} style = {trStyle} onClick = {() => (disabled ? null : onToggle(row))}>
        <Td style = {{ padding: 6 }}>
          <RankedName name = {row.teamName} summary = {row.summary} rankKey = {rankKey} />
          <div>
            <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
              {[formatRecord(row.summary), note].filter((value) => !!value).join(' · ')}
            </Typography>
          </div>
        </Td>
        <Td style = {{ padding: 6 }}>
          <span style = {{ color: theme.text.secondary, marginRight: 4 }}>{row.atHome ? 'vs' : '@'}</span>
          <RankedName name = {row.opponentName} summary = {row.opponentSummary} rankKey = {rankKey} />
          {compact ? <div><Typography type = 'caption' style = {{ color: theme.text.secondary }}>{time}</Typography></div> : ''}
        </Td>
        {compact ? '' : <Td style = {{ padding: 6, whiteSpace: 'nowrap' }}>{time}</Td>}
        <Td style = {{ padding: 6 }}><EdgeCell eloGap = {row.eloGap} /></Td>
        <Td style = {{ padding: 6, width: 60 }}><WinCell row = {row} byProbability = {byProbability} /></Td>
        {
          showLater ? (
            <Td style = {{ padding: 6, width: 60 }}>
              <LaterCell value = {team_id_x_future_value ? (team_id_x_future_value[row.team_id] || null) : undefined} />
            </Td>
          ) : ''
        }
        <Td style = {{ padding: 6, width: 80, textAlign: 'right' }}>
          <Button
            value = {row.team_id}
            title = {chosen ? 'Chosen' : 'Pick'}
            ink = {!chosen}
            disabled = {disabled}
            onClick = {(e) => {
              // the row toggles too, so stop this click from toggling twice
              e.stopPropagation();
              onToggle(row);
            }}
          />
        </Td>
      </Tr>
    );
  };

  return (
    <div>
      {groups.map((group) => {
        const showAll = !!expanded[group.key];
        let visible = showAll ? group.rows : group.rows.slice(0, GROUP_PREVIEW);

        // the choice stays in view even when it ranks below the preview
        const chosen = group.rows.find((row) => row.team_id === selectedTeamID);

        if (!showAll && chosen && !visible.includes(chosen)) {
          visible = [...visible, chosen];
        }

        return (
          <div key = {group.key} style = {{ marginBottom: 16 }}>
            <Typography type = 'subtitle1' style = {{ margin: '10px 5px 4px 5px', color: theme.text.secondary }}>
              {`${group.label} · ${group.rows.length}`}
            </Typography>
            <div style = {{ overflowX: 'auto' }}>
              <Table>
                <Thead>
                  <Tr>
                    {heads.map((head, index) => <Td key = {index} style = {headStyle}>{head}</Td>)}
                  </Tr>
                </Thead>
                <Tbody>
                  {visible.map(renderRow)}
                </Tbody>
              </Table>
            </div>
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

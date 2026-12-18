'use client';

import React, { useMemo, useState } from 'react';
import { Table, Tbody, Td, Thead, Tr, Typography, useTheme } from '@esmalley/react-material-ui';
import { Objector } from '@esmalley/ts-utils';
import { General, GameStint } from '@srating-io/types';
import HelperGame from '@/components/helpers/Game';
import HelperGeneral from '@/components/helpers/General';
import Organization from '@/components/helpers/Organization';
import Url from '@/components/helpers/Url';
import {
  formatLength, getIncompleteReasons, getLineupColors, getMinutes, getPairs, getPeriods, getPlayerIds, getSeconds, getTeamCheck,
  isMinutesOff, MINUTES_TOLERANCE, StintData, StintPair, TeamCheck,
} from '@/components/helpers/Stint';
import { useNavigation } from '@/components/hooks/useNavigation';
import { useAppSelector } from '@/redux/hooks';
import { useTableStyles } from '@/components/generic/Team/Contents/Staff/shared';

type Side = 'away' | 'home';

type CheckRow = [string, (check: TeamCheck) => { text: string; ok: boolean | null }];

const yesNo = (value: boolean) => (value ? 'yes' : 'no');

const getStatusText = (status: GameStint.Status | null) => {
  if (!status) {
    return 'no status row';
  }
  return status.complete ? 'complete' : 'incomplete';
};

/** What each team's rows are checked for, with whether it passed (null when it is only a number). */
const CHECK_ROWS: CheckRow[] = [
  ['Status', (c) => ({ text: getStatusText(c.status), ok: !!(c.status && c.status.complete) })],
  ['Parser version', (c) => ({ text: c.status ? `v${c.status.version}` : '-', ok: null })],
  ['Score matched', (c) => ({ text: c.status ? yesNo(!!c.status.score_matched) : '-', ok: c.status ? !!c.status.score_matched : false })],
  ['Seconds with five on', (c) => ({ text: c.status ? `${c.status.seconds_five} / ${c.status.seconds_expected}` : '-', ok: c.status ? c.status.seconds_five === c.status.seconds_expected : false })],
  ['Inferred starters', (c) => ({ text: c.status ? String(c.status.inferred_players) : '-', ok: c.status ? c.status.inferred_players === 0 : null })],
  ['Unmatched names', (c) => ({ text: c.status ? String(c.status.unmatched_players) : '-', ok: c.status ? c.status.unmatched_players === 0 : null })],
  ['Deviations', (c) => ({ text: c.status ? String(c.status.deviations) : '-', ok: c.status ? c.status.deviations === 0 : null })],
  ['Stints', (c) => ({ text: String(c.stints), ok: c.stints > 0 })],
  ['Starts at 0', (c) => ({ text: yesNo(c.starts_at_zero), ok: c.starts_at_zero })],
  ['Gaps / overlaps', (c) => ({ text: `${c.gaps} / ${c.overlaps}`, ok: c.gaps === 0 && c.overlaps === 0 })],
  ['Ends at', (c) => ({ text: `${c.end_seconds} of ${c.expected_seconds}`, ok: Math.abs(c.end_seconds - c.expected_seconds) < 0.005 })],
  ['Broken parent links', (c) => ({ text: String(c.bad_parents), ok: c.bad_parents === 0 })],
  ['Broken mirrors', (c) => ({ text: String(c.bad_mirrors), ok: c.bad_mirrors === 0 })],
  ['Fives without 5 players', (c) => ({ text: String(c.bad_fives), ok: c.bad_fives === 0 })],
  ['Stint points vs final', (c) => ({ text: `${c.points} vs ${c.final_score === null ? '-' : c.final_score}`, ok: c.final_score === null ? null : c.points === c.final_score })],
  ['Garbage time', (c) => ({ text: formatLength(c.garbage_seconds), ok: null })],
  [`Players off box minutes by ${MINUTES_TOLERANCE}+`, (c) => ({ text: String(c.minutes_off), ok: c.minutes_off === 0 })],
];

/** The rows read from game_stint_status, all an incomplete game has. */
const STATUS_CHECK_ROWS = CHECK_ROWS.slice(0, 7);

const LANE_HEIGHT = 26;
const MARKER_HEIGHT = 5;

/**
 * Every stint row of one game, for checking the rebuild by eye: the checks each team's rows must
 * pass, a timeline of both teams' fives, the rows paired with their mirrors, and stint minutes
 * against the box score.
 */
const Stints = ({ game, data }: { game: General.Game; data: StintData }) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const sport = Organization.getPath({ organizations, organization_id: game.organization_id });
  const { headStyle, cellStyle, clickableStyle, getStripe } = useTableStyles();
  const [active, setActive] = useState<number | null>(null);

  const Game = new HelperGame({ game });
  const dark = theme.mode === 'dark';
  const best = HelperGeneral.getBestColor();
  const worst = HelperGeneral.getWorstColor();
  const activeColor = dark ? theme.info.dark : theme.info.light;

  const names = { away: Game.getTeamNameShort('away'), home: Game.getTeamNameShort('home') };
  const team_ids = { away: game.away_team_id, home: game.home_team_id };

  const pairs = useMemo(() => getPairs(data, game.away_team_id, game.home_team_id), [data, game.away_team_id, game.home_team_id]);
  const colors = useMemo(() => getLineupColors(pairs, dark), [pairs, dark]);
  const periods = useMemo(() => getPeriods(data), [data]);
  const minutes = useMemo(() => getMinutes(data), [data]);
  const checks = useMemo(() => ({
    away: getTeamCheck(data, game.away_team_id, game.away_score === null || game.away_score === undefined ? null : +game.away_score),
    home: getTeamCheck(data, game.home_team_id, game.home_score === null || game.home_score === undefined ? null : +game.home_score),
  }), [data, game.away_team_id, game.home_team_id, game.away_score, game.home_score]);

  const total = periods[periods.length - 1].end;
  const problemCount = pairs.filter((pair) => pair.problems.length).length;

  const goPlayer = (player: GameStint.Player | undefined, player_id: string) => {
    navigation.player(Url.player({ sport, player: { slug: player?.slug, player_id } }));
  };

  const scrollTo = (index: number) => {
    setActive(index);
    const row = document.getElementById(`stint-row-${index}`);
    if (row) {
      row.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  };

  const okColor = (ok: boolean | null) => {
    if (ok === null) {
      return undefined;
    }
    return ok ? best : worst;
  };

  const renderFive = (pair: StintPair, side: Side) => {
    const stint = pair[side];
    if (!stint) {
      return <span style = {{ color: worst }}>missing</span>;
    }
    return (
      <span style = {{ display: 'inline-flex', alignItems: 'center' }}>
        <span title = {stint.lineup_key} style = {{ width: 10, height: 10, borderRadius: 2, marginRight: 6, flexShrink: 0, backgroundColor: colors.get(stint.lineup_key) }} />
        {getPlayerIds(stint).map((player_id, i) => {
          const player = data.players[player_id];
          const entered = pair.entered[side].has(player_id);
          return (
            <span key = {player_id}>
              {i > 0 ? <span style = {{ margin: '0px 4px', opacity: 0.5 }}>·</span> : ''}
              <span
                title = {entered ? 'came in this stint' : undefined}
                style = {{ cursor: 'pointer', fontWeight: entered ? 700 : 400, textDecoration: 'underline', textDecorationStyle: 'dotted', textUnderlineOffset: 3 }}
                onClick = {() => goPlayer(player, player_id)}
              >
                {player ? player.last_name || player.first_name || 'Unknown' : 'Unknown'}
              </span>
            </span>
          );
        })}
      </span>
    );
  };

  const renderLane = (side: Side, laneIndex: number) => {
    const y = MARKER_HEIGHT + 2 + laneIndex * (LANE_HEIGHT + 4);
    return pairs.map((pair) => {
      const stint = pair[side];
      if (!stint) {
        return null;
      }
      const isActive = active === pair.index;
      return (
        <rect
          key = {`${side}-${pair.index}`}
          x = {(stint.start_seconds / total) * 1000}
          y = {y}
          width = {Math.max((getSeconds(stint) / total) * 1000, 0.5)}
          height = {LANE_HEIGHT}
          fill = {colors.get(stint.lineup_key)}
          fillOpacity = {stint.garbage_time ? 0.35 : 1}
          stroke = {isActive ? theme.text.primary : theme.background.main}
          strokeWidth = {isActive ? 2 : 0.5}
          vectorEffect = 'non-scaling-stroke'
          style = {{ cursor: 'pointer' }}
          onMouseEnter = {() => setActive(pair.index)}
          onClick = {() => scrollTo(pair.index)}
        >
          <title>{`${names[side]} ${stint.period} ${stint.start_clock}-${stint.end_clock}: ${getPlayerIds(stint).map((id) => data.players[id]?.last_name || 'Unknown').join(', ')} (${stint.points}-${stint.opponent_points})`}</title>
        </rect>
      );
    });
  };

  const svgHeight = MARKER_HEIGHT + 2 + 2 * (LANE_HEIGHT + 4);

  const renderMinutes = (side: Side) => {
    const rows = minutes.filter((row) => row.player.team_id === team_ids[side]);
    return (
      <div style = {{ flex: '1 1 320px', overflowX: 'auto' }}>
        <Typography type = 'subtitle2' style = {{ margin: '5px 0px' }}>{Game.getTeamName(side)}</Typography>
        <Table>
          <Thead>
            <Tr>
              {['Player', 'Stint min', 'Box min', 'Diff'].map((label) => (
                <Td key = {label} style = {{ ...headStyle, cursor: 'default' }}><Typography type = 'caption' style = {{ fontWeight: 500 }}>{label}</Typography></Td>
              ))}
            </Tr>
          </Thead>
          <Tbody>
            {rows.map((row, index) => (
              <Tr
                key = {row.player.player_id}
                style = {Objector.extender({}, clickableStyle, { backgroundColor: getStripe(index) })}
                onClick = {() => goPlayer(row.player, row.player.player_id)}
              >
                <Td style = {cellStyle}>{[row.player.first_name, row.player.last_name].filter(Boolean).join(' ') || 'Unknown'}</Td>
                <Td style = {cellStyle}>{row.stint_minutes.toFixed(2)}</Td>
                <Td style = {cellStyle}>{row.box_minutes === null ? '-' : row.box_minutes.toFixed(2)}</Td>
                <Td style = {{ ...cellStyle, color: isMinutesOff(row.diff) ? worst : undefined, fontWeight: isMinutesOff(row.diff) ? 700 : 400 }}>
                  {row.diff === null ? '-' : `${row.diff > 0 ? '+' : ''}${row.diff.toFixed(2)}`}
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </div>
    );
  };

  const renderChecks = (rows: CheckRow[]) => (
    <div style = {{ overflowX: 'auto', marginBottom: 20 }}>
      <Table>
        <Thead>
          <Tr>
            <Td style = {{ ...headStyle, cursor: 'default' }}><Typography type = 'caption' style = {{ fontWeight: 500 }}>Check</Typography></Td>
            <Td style = {{ ...headStyle, cursor: 'default' }}><Typography type = 'caption' style = {{ fontWeight: 500 }}>{names.away}</Typography></Td>
            <Td style = {{ ...headStyle, cursor: 'default' }}><Typography type = 'caption' style = {{ fontWeight: 500 }}>{names.home}</Typography></Td>
          </Tr>
        </Thead>
        <Tbody>
          {rows.map(([label, getValue], index) => {
            const away = getValue(checks.away);
            const home = getValue(checks.home);
            return (
              <Tr key = {label} style = {{ backgroundColor: getStripe(index) }}>
                <Td style = {cellStyle}>{label}</Td>
                <Td style = {{ ...cellStyle, color: okColor(away.ok), fontWeight: away.ok === false ? 700 : 400 }}>{away.text}</Td>
                <Td style = {{ ...cellStyle, color: okColor(home.ok), fontWeight: home.ok === false ? 700 : 400 }}>{home.text}</Td>
              </Tr>
            );
          })}
        </Tbody>
      </Table>
    </div>
  );

  if (!data.stints.length) {
    // stints are saved for both teams or neither, so an incomplete game only has its status rows
    return (
      <div style = {{ maxWidth: 1400, margin: 'auto' }}>
        <Typography type = 'body1' style = {{ marginBottom: 6 }}>No stints were saved for this game.</Typography>
        {(['away', 'home'] as Side[]).map((side) => {
          const reasons = getIncompleteReasons(checks[side].status);
          let text = reasons.join('; ');
          if (!reasons.length) {
            text = 'complete, but stints are only saved when both teams are complete';
          }
          return (
            <Typography key = {side} type = 'body2' style = {{ color: reasons.length ? worst : theme.text.secondary }}>
              {`${Game.getTeamName(side)}: ${text}`}
            </Typography>
          );
        })}
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', margin: '10px 0px' }}>
          {'Incomplete games are replayed once a day from the stored play-by-play. To see the exact plays behind these counts: ' +
            `py processors/processNCAALineups.py ${game.season} --dry-run --explain --game ${game.game_id}`}
        </Typography>
        {renderChecks(STATUS_CHECK_ROWS)}
      </div>
    );
  }

  return (
    <div style = {{ maxWidth: 1400, margin: 'auto' }}>
      <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 10 }}>
        {`Our rebuild of who was on the floor, from the official play-by-play. ${pairs.length} stints, ` +
          `${problemCount ? `${problemCount} with problems (red #)` : 'none with problems'}. ` +
          'Bold names came in that stint. Faded blocks are garbage time. Click a block or a row to match them up.'}
      </Typography>

      {renderChecks(CHECK_ROWS)}

      <div style = {{ display: 'flex', marginBottom: 20 }} onMouseLeave = {() => setActive(null)}>
        <div style = {{ width: 50, flexShrink: 0, paddingTop: MARKER_HEIGHT + 2 }}>
          <Typography type = 'caption' style = {{ display: 'block', height: LANE_HEIGHT + 4, lineHeight: `${LANE_HEIGHT}px` }}>{names.away}</Typography>
          <Typography type = 'caption' style = {{ display: 'block', height: LANE_HEIGHT + 4, lineHeight: `${LANE_HEIGHT}px` }}>{names.home}</Typography>
        </div>
        <div style = {{ flex: 1, minWidth: 0 }}>
          <svg viewBox = {`0 0 1000 ${svgHeight}`} preserveAspectRatio = 'none' width = '100%' height = {svgHeight} style = {{ display: 'block' }}>
            {pairs.filter((pair) => pair.problems.length).map((pair) => {
              const stint = (pair.away || pair.home) as GameStint.Stint;
              return (
                <rect
                  key = {`problem-${pair.index}`}
                  x = {(stint.start_seconds / total) * 1000}
                  y = {0}
                  width = {Math.max((getSeconds(stint) / total) * 1000, 2)}
                  height = {MARKER_HEIGHT}
                  fill = {worst}
                  style = {{ cursor: 'pointer' }}
                  onClick = {() => scrollTo(pair.index)}
                >
                  <title>{pair.problems.join('; ')}</title>
                </rect>
              );
            })}
            {renderLane('away', 0)}
            {renderLane('home', 1)}
            {periods.slice(1).map((period) => (
              <line
                key = {period.label}
                x1 = {(period.start / total) * 1000}
                x2 = {(period.start / total) * 1000}
                y1 = {0}
                y2 = {svgHeight}
                stroke = {theme.text.primary}
                strokeWidth = {1.5}
                vectorEffect = 'non-scaling-stroke'
              />
            ))}
          </svg>
          <div style = {{ position: 'relative', height: 18 }}>
            {periods.map((period) => (
              <Typography
                key = {period.label}
                type = 'caption'
                style = {{ position: 'absolute', left: `${(((period.start + period.end) / 2) / total) * 100}%`, transform: 'translateX(-50%)', color: theme.text.secondary }}
              >
                {period.label}
              </Typography>
            ))}
          </div>
        </div>
      </div>

      <div style = {{ overflowX: 'auto', marginBottom: 20 }}>
        <Table>
          <Thead>
            <Tr>
              {['#', 'Per', 'Start', 'End', 'Len', `${names.away} five`, 'Pts', 'Poss', 'Score', 'Pts', 'Poss', `${names.home} five`, 'GT', 'Problems'].map((label, i) => (
                <Td key = {`${label}-${i}`} style = {{ ...headStyle, cursor: 'default' }}><Typography type = 'caption' style = {{ fontWeight: 500 }}>{label}</Typography></Td>
              ))}
            </Tr>
          </Thead>
          <Tbody>
            {pairs.map((pair) => {
              const stint = (pair.away || pair.home) as GameStint.Stint;
              const bad = pair.problems.length > 0;
              let backgroundColor = getStripe(pair.index);
              if (active === pair.index) {
                backgroundColor = activeColor;
              }
              return (
                <Tr key = {pair.index} style = {{ backgroundColor, cursor: 'pointer' }} onClick = {() => setActive(active === pair.index ? null : pair.index)}>
                  <Td id = {`stint-row-${pair.index}`} style = {{ ...cellStyle, backgroundColor: bad ? worst : undefined, color: bad ? '#fff' : undefined }}>{pair.index + 1}</Td>
                  <Td style = {cellStyle}>{stint.period}</Td>
                  <Td style = {cellStyle}>{stint.start_clock}</Td>
                  <Td style = {cellStyle}>{stint.end_clock}</Td>
                  <Td style = {cellStyle}>{formatLength(getSeconds(stint))}</Td>
                  <Td style = {cellStyle}>{renderFive(pair, 'away')}</Td>
                  <Td style = {cellStyle}>{pair.away ? pair.away.points : '-'}</Td>
                  <Td style = {cellStyle}>{pair.away ? pair.away.possessions : '-'}</Td>
                  <Td style = {{ ...cellStyle, fontWeight: 600 }}>{`${pair.score.away}-${pair.score.home}`}</Td>
                  <Td style = {cellStyle}>{pair.home ? pair.home.points : '-'}</Td>
                  <Td style = {cellStyle}>{pair.home ? pair.home.possessions : '-'}</Td>
                  <Td style = {cellStyle}>{renderFive(pair, 'home')}</Td>
                  <Td style = {cellStyle}>{stint.garbage_time ? 'yes' : ''}</Td>
                  <Td style = {{ ...cellStyle, color: bad ? worst : theme.text.secondary }}>{bad ? pair.problems.join('; ') : '-'}</Td>
                </Tr>
              );
            })}
          </Tbody>
        </Table>
      </div>

      <div style = {{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
        {renderMinutes('away')}
        {renderMinutes('home')}
      </div>
    </div>
  );
};

export default Stints;

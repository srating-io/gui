'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import CloseIcon from '@esmalley/react-material-icons/Close';
import {
  Button, Calendar, IconButton, Inputs, Paper, Plane, Skeleton, Table, Tbody, Td, Thead, Tooltip, Tr, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { Color, Dates } from '@esmalley/ts-utils';
import { Team } from '@srating-io/types';
import { useClientAPI } from '@/components/clientAPI';
import Locked from '@/components/generic/Billing/Locked';
import TeamSearch from '@/components/generic/FantasyGroup/Contents/Draft/TeamSearch';
import HelperGeneral from '@/components/helpers/General';
import {
  formatPlan, getDateRange, getQuad, getRows, parsePlan, PlannedGame, PlannerData, Site, SITES,
} from '@/components/helpers/Planner';
import Url from '@/components/helpers/Url';
import { useNavigation } from '@/components/hooks/useNavigation';
import { useTableStyles } from '@/components/hooks/useTableStyles';

const QUADS: Team.Quad[] = [1, 2, 3, 4];

const SITE_LABELS: {[site in Site]: string} = { home: 'Home', neutral: 'Neutral', away: 'Away' };

const getGameKey = (game: PlannedGame) => `${game.team_id}~${game.site}`;

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/**
 * Win chance for each game, asked for one at a time: every answer is a full run of the model. An
 * empty answer means no subscription, so nothing else is asked for.
 */
const useWinChances = (
  { organization_id, division_id, season, team_id, games }:
  { organization_id: string; division_id: string; season: number; team_id: string; games: PlannedGame[] },
) => {
  const [chances, setChances] = useState<{[key: string]: number | null}>({});
  const [locked, setLocked] = useState(false);

  const next = locked ? undefined : games.find((game) => !(getGameKey(game) in chances));
  const key = next ? getGameKey(next) : null;

  useEffect(() => {
    if (!key) {
      return undefined;
    }
    const [opponent_team_id, site] = key.split('~');
    const away = site === 'away';
    let cancelled = false;

    useClientAPI({
      class: 'prediction',
      function: 'compare',
      arguments: {
        organization_id,
        division_id,
        season,
        home_team_id: away ? opponent_team_id : team_id,
        away_team_id: away ? team_id : opponent_team_id,
        neutral_site: site === 'neutral',
      },
    }).then((response) => {
      if (cancelled) {
        return;
      }
      const chance = response && (away ? response.away : response.home);
      if (response && !response.error && (chance === undefined || chance === null)) {
        setLocked(true);
      } else {
        setChances((current) => ({ ...current, [key]: response && !response.error ? +chance : null }));
      }
    }).catch(() => {
      if (!cancelled) {
        setChances((current) => ({ ...current, [key]: null }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [key, organization_id, division_id, season, team_id]);

  return { chances, locked };
};

/** The day of a planned game. Opens on the season being planned, with days either team is booked grayed out. */
const DayPicker = (
  { date, opensAt, min, max, booked, onChange }:
  { date: string | null; opensAt: string; min: string; max: string; booked: Set<string>; onChange: (date: string | null) => void },
) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  // the calendar marks the day it opens on, so land on a free one
  let start = date || opensAt;
  while (!date && booked.has(start) && start < max) {
    start = Dates.format(Dates.add(`${start} 00:00:00`, 1, 'days'), 'Y-m-d');
  }

  const handleChange = (value: string | null) => {
    setAnchor(null);
    onChange(value);
  };

  return (
    <div>
      <Button type = 'select' ink title = {date ? Dates.format(Dates.parse(date), 'D, M j') : 'Pick a date'} value = 'pick-date' onClick = {(e) => setAnchor(e.currentTarget as HTMLElement)} />
      <Plane open = {Boolean(anchor)} anchor = {anchor} onClose = {() => setAnchor(null)}>
        <Paper>
          <Calendar
            // a bare date would read as UTC, the evening before in the US
            value = {`${start} 00:00:00`}
            onChange = {(day) => handleChange(Dates.format(day, 'Y-m-d'))}
            minDate = {min}
            maxDate = {max}
            shouldDisableDate = {(day) => booked.has(Dates.format(day, 'Y-m-d'))}
          />
          {date ? <div style = {{ textAlign: 'right', padding: 4 }}><Button ink title = 'Clear date' value = 'clear-date' onClick = {() => handleChange(null)} /></div> : ''}
        </Paper>
      </Plane>
    </div>
  );
};

/** Try out next season's non-conference opponents. The plan lives in the url, so it can be shared. */
const Planner = (
  { organization_id, division_id, season, team_id, sport, data }:
  { organization_id: string; division_id: string; season: number; team_id: string; sport: string; data: PlannerData },
) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const searchParams = useSearchParams();
  const { headStyle: baseHeadStyle, cellStyle: baseCellStyle, getStripe } = useTableStyles();
  const headStyle: React.CSSProperties = { ...baseHeadStyle, padding: '4px', cursor: 'default' };
  const cellStyle: React.CSSProperties = { ...baseCellStyle, padding: '6px 4px' };
  const [notice, setNotice] = useState<string | null>(null);
  const [inputHandler] = useState(() => new Inputs());

  const plan = searchParams?.get('plan');
  const games = useMemo(() => parsePlan(data, team_id, plan), [data, team_id, plan]);
  const rows = useMemo(() => getRows(data, team_id, games), [data, team_id, games]);
  const { chances, locked } = useWinChances({ organization_id, division_id, season, team_id, games });

  const { min, max } = getDateRange(data.planned_season);
  const label = `${data.planned_season - 1}-${String(data.planned_season).slice(2)}`;
  const number_of_teams = Object.keys(data.teams).length;

  const quadColors: {[quad in Team.Quad]: string} = {
    1: theme.success.main,
    2: theme.info.main,
    3: theme.warning.main,
    4: theme.grey[500],
  };

  const save = (next: PlannedGame[]) => {
    const params = new URLSearchParams(window.location.search);
    if (next.length) {
      params.set('plan', formatPlan(data, next));
    } else {
      params.delete('plan');
    }
    window.history.replaceState(null, '', `?${params.toString()}`);
  };

  const update = (opponent_team_id: string, changes: Partial<PlannedGame>) => {
    save(games.map((game) => (game.team_id === opponent_team_id ? { ...game, ...changes } : game)));
  };

  const handleAdd = (opponent_team_id: string | null) => {
    if (!opponent_team_id) {
      return;
    }
    const opponent = data.teams[opponent_team_id];
    const conference_id = data.teams[team_id]?.conference_id;
    if (opponent_team_id === team_id) {
      setNotice('Pick another team to play.');
    } else if (!opponent) {
      setNotice('That team has no rank this season, so it can not be planned.');
    } else if (conference_id && opponent.conference_id === conference_id) {
      setNotice(`${opponent.name} is in the same conference, so that game is not yours to schedule.`);
    } else if (games.some((game) => game.team_id === opponent_team_id)) {
      setNotice(`${opponent.name} is already in the plan.`);
    } else {
      setNotice(null);
      save([...games, { team_id: opponent_team_id, site: 'home', date: null }]);
    }
  };

  // rows are in date order, so a new game's calendar opens where the plan left off
  const lastDate = rows.filter((row) => row.date).pop()?.date || null;

  const getBooked = (opponent_team_id: string) => new Set([
    ...(data.teams[team_id]?.dates || []),
    ...data.teams[opponent_team_id].dates,
    ...games.filter((game) => game.team_id !== opponent_team_id && game.date).map((game) => game.date as string),
  ]);

  const handleTeam = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    navigation.team(href);
  };

  const planned: {[quad in Team.Quad]: number} = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const game of games) {
    planned[getQuad(data, game.team_id, game.site)] += 1;
  }

  const known = games.map((game) => chances[getGameKey(game)]).filter((chance): chance is number => typeof chance === 'number');
  const expectedWins = games.length && known.length === games.length ? sum(known) : null;

  const getWinCell = (game: PlannedGame) => {
    if (locked) {
      return <Locked iconFontSize = '18px' />;
    }
    const chance = chances[getGameKey(game)];
    if (chance === undefined) {
      return <Skeleton style = {{ backgroundColor: theme.grey[500], width: 30 }} />;
    }
    if (chance === null) {
      return '-';
    }
    return <span style = {{ color: Color.lerpColor(HelperGeneral.getWorstColor(), HelperGeneral.getBestColor(), chance) }}>{`${(chance * 100).toFixed(0)}%`}</span>;
  };

  const getHead = (text: string, hint?: string) => (
    <Td style = {headStyle}>
      {hint ?
        <Tooltip text = {hint}><span><Typography type = 'caption' style = {{ fontWeight: 500 }}>{text}</Typography></span></Tooltip> :
        <Typography type = 'caption' style = {{ fontWeight: 500 }}>{text}</Typography>}
    </Td>
  );

  return (
    <div style = {{ maxWidth: 900, margin: 'auto', padding: '10px 5px' }}>
      <Typography type = 'body1'>{`Try non-conference opponents for ${label} and see what each game is worth.`}</Typography>

      <div style = {{ maxWidth: 400, margin: '10px 0px' }}>
        <TeamSearch inputHandler = {inputHandler} organization_id = {organization_id} division_id = {division_id} handleSelect = {handleAdd} clearOnSelect />
        {notice ? <Typography type = 'caption' style = {{ display: 'block', color: theme.error.main, marginTop: 4 }}>{notice}</Typography> : ''}
      </div>

      <div style = {{ maxWidth: 400, marginBottom: 16 }}>
        <Table>
          <Thead>
            <Tr>
              {getHead('Non-conference games')}
              {QUADS.map((quad) => <React.Fragment key = {quad}>{getHead(`Q${quad}`, quad === 1 ? 'sRating quadrants, from our rank and where the game is played. Q1 is the toughest.' : undefined)}</React.Fragment>)}
              {getHead('Total')}
            </Tr>
          </Thead>
          <Tbody>
            {[{ title: `${label} plan`, counts: planned }, { title: 'This season', counts: data.current }].map((row, index) => (
              <Tr key = {row.title} style = {{ backgroundColor: getStripe(index) }}>
                <Td style = {{ ...cellStyle, width: '100%' }}>{row.title}</Td>
                {QUADS.map((quad) => <Td key = {quad} style = {cellStyle}>{row.counts[quad]}</Td>)}
                <Td style = {cellStyle}>{sum(QUADS.map((quad) => row.counts[quad]))}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
        {expectedWins !== null ? (
          <Typography type = 'body2' style = {{ marginTop: 6 }}>
            {`Expected record: ${expectedWins.toFixed(1)}-${(games.length - expectedWins).toFixed(1)}`}
          </Typography>
        ) : ''}
      </div>

      {rows.length ? (
        <Table>
          <Thead>
            <Tr>
              {getHead('Opponent')}
              {getHead('Miles', 'Straight-line miles from the last game, or from home after a few days off')}
              {getHead('Rest', 'Days since the planned game before it')}
              {getHead('Win %', 'With both teams as they are this season')}
              <Td style = {headStyle} />
            </Tr>
          </Thead>
          <Tbody>
            {rows.map((row, index) => {
              const opponent = data.teams[row.team_id];
              const href = Url.team({ sport, team: { slug: opponent.slug, team_id: row.team_id } });
              return (
                <Tr key = {row.team_id} style = {{ backgroundColor: getStripe(index) }}>
                  <Td style = {{ ...cellStyle, width: '100%', whiteSpace: 'normal' }}>
                    <span style = {{
                      verticalAlign: 'super', fontSize: 10, marginRight: 4, color: Color.lerpColor(HelperGeneral.getBestColor(), HelperGeneral.getWorstColor(), opponent.rank / number_of_teams),
                    }}>{opponent.rank}</span>
                    <a style = {{ cursor: 'pointer', color: theme.link.primary }} onClick = {(e) => handleTeam(e, href)} href = {href}>{opponent.name}</a>
                    <div style = {{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 12px', marginTop: 6 }}>
                      <div style = {{ display: 'flex', gap: 4 }}>
                        {SITES.map((site) => {
                          const quad = getQuad(data, row.team_id, site);
                          const selected = site === row.site;
                          return (
                            <button
                              key = {site}
                              type = 'button'
                              aria-pressed = {selected}
                              onClick = {() => update(row.team_id, { site })}
                              style = {{
                                padding: '4px 6px',
                                fontSize: 12,
                                fontFamily: 'inherit',
                                borderRadius: 4,
                                cursor: 'pointer',
                                color: 'inherit',
                                background: selected ? theme.grey[theme.mode === 'light' ? 300 : 700] : 'none',
                                border: `1px solid ${selected ? quadColors[quad] : theme.grey[500]}`,
                                fontWeight: selected ? 600 : 400,
                              }}
                            >
                              {SITE_LABELS[site]} <span style = {{ color: quadColors[quad], fontWeight: 600 }}>{`Q${quad}`}</span>
                            </button>
                          );
                        })}
                      </div>
                      <DayPicker
                        date = {row.date}
                        opensAt = {lastDate || min}
                        min = {min}
                        max = {max}
                        booked = {getBooked(row.team_id)}
                        onChange = {(date) => update(row.team_id, { date })}
                      />
                    </div>
                    {row.conflict ? <Typography type = 'caption' style = {{ display: 'block', color: theme.error.main, marginTop: 4 }}>{row.conflict}</Typography> : ''}
                  </Td>
                  <Td style = {cellStyle}>{row.miles === null ? '-' : Math.round(row.miles).toLocaleString('en-US')}</Td>
                  <Td style = {cellStyle}>{row.rest === null ? '-' : row.rest}</Td>
                  <Td style = {cellStyle}>{getWinCell(row)}</Td>
                  <Td style = {{ ...cellStyle, padding: '6px 0px' }}>
                    <IconButton value = {`remove-${row.team_id}`} aria-label = {`Remove ${opponent.name}`} onClick = {() => save(games.filter((game) => game.team_id !== row.team_id))} icon = {<CloseIcon style = {{ fontSize: 16 }} />} />
                  </Td>
                </Tr>
              );
            })}
          </Tbody>
        </Table>
      ) : (
        <Typography type = 'body2' style = {{ textAlign: 'center', margin: '20px 0px' }}>Search for a team above to add the first game.</Typography>
      )}

      <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginTop: 10 }}>
        {`Ranks are this season's sRating ranks, standing in for ${label}. Days are checked against the ${label} games announced so far. The link to this page saves the plan.`}
      </Typography>
    </div>
  );
};

export default Planner;

'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, LinearProgress, Paper, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';
import { Fantasy, General } from '@srating-io/types';
import { useClientAPI } from '@/components/clientAPI';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/fantasy_group-slice';
import { getOwnEntries } from '@/components/helpers/FantasyGroup';
import { findSlateByDate, getEligibleDates, getSlateEasternRange, getSlateLabel, hasSurvivorDateBar } from '@/components/helpers/FantasySlate';
import DateBar, { getBreakPoint, getDateBarHeight, getMarginTop } from '@/components/generic/DateBar';
import { getNavHeaderHeight } from '@/components/generic/FantasyGroup/NavBar';
import Overview from './Overview';
import Run from './Run';
import useRuns from './useRuns';
import Slate from './Slate';
import TeamsRemaining from './TeamsRemaining';
import { FutureValue, SlateTeamSummary, getRowKey } from './rows';

/**
 * The survivor room: the slate that is open, what this entry has already spent, and the choice.
 *
 * Two loads rather than one. The strip of slates changes once a day at most, while the open slate
 * moves with the schedule and has to come back fresh after a selection -- holding both in one call
 * meant refetching the whole run to show one changed row.
 *
 * The strip lives in the store rather than in here, because that is where the group's broadcasts
 * land: generate, lockDue and resolveDue all push `fantasy_slates`, so a lock or an elimination
 * arrives on its own instead of waiting for a reload.
 */

type SlateData = {
  fantasy_slate: Fantasy.FantasySlate;
  games: General.Games;
  teams: General.Teams;
  total_teams: number;
  game_id_x_game_outlook: {[game_id: string]: General.GameOutlook};
  fantasy_selections: Fantasy.FantasySelections;
  fantasy_entry_id_x_used_team_ids: {[fantasy_entry_id: string]: string[]};
  // optional until the api that sends it is deployed everywhere
  team_id_x_team_summary?: {[team_id: string]: SlateTeamSummary};
  error?: string;
};

// one object for good, so its absence does not read as a change
const NO_SUMMARIES: {[team_id: string]: SlateTeamSummary} = {};

const ClientSkeleton = () => {
  const theme = useTheme();

  return (
    <div style = {{ padding: 20 }}>
      <LinearProgress color = {theme.secondary.main} containerStyle={{ width: '50%', margin: 'auto' }} />
    </div>
  );
};

/**
 * `seasonDates` is every date the sport plays on this season, read on the server because the api
 * blacklists that call for a client. The league's own run is not stored anywhere -- only two slates
 * exist at a time -- so the stretch of days it will cover is derived from it here.
 */
const Client = (
  { fantasy_group_id, seasonDates = [] }:
  { fantasy_group_id: string; seasonDates?: string[] },
) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const fantasy_entrys = useAppSelector((state) => state.fantasyGroupReducer.fantasy_entrys);
  const fantasy_slates = useAppSelector((state) => state.fantasyGroupReducer.fantasy_slates);
  const fantasy_group = useAppSelector((state) => state.fantasyGroupReducer.fantasy_group);
  const viewing_fantasy_entry_id = useAppSelector((state) => state.fantasyGroupReducer.fantasy_entry_id);
  const user_id = useAppSelector((state) => state.userReducer.user.user_id);
  const session_id = useAppSelector((state) => state.userReducer.session_id);

  const { width } = useWindowDimensions();
  const compact = width < getBreakPoint();
  // the entry and week buttons, which stacked up above the games on a phone
  const choiceStyle: React.CSSProperties = compact ? { minWidth: 72, height: 32, padding: '0px 10px', fontSize: 13 } : {};

  const [selectedSlateID, setSelectedSlateID] = useState<string | null>(null);
  const [slateData, setSlateData] = useState<SlateData | null>(null);
  const [loadedSlates, setLoadedSlates] = useState(false);
  const [loadingSlate, setLoadingSlate] = useState(false);
  const [slateFailed, setSlateFailed] = useState(false);
  // null while it loads, false when the api could not give it; it trails the slate, so the table
  // never waits on it
  const [futureValue, setFutureValue] = useState<{[team_id: string]: FutureValue} | null | false>(null);
  const [showUsed, setShowUsed] = useState(false);
  // the slate whose deadline passed while it was open, ahead of the lock the api broadcasts
  const [closedSlateID, setClosedSlateID] = useState<string | null>(null);

  // Which of this user's entries the room is acting for. An id rather than an index, so the
  // selection survives the list reordering under a broadcast.
  const [selectedEntryID, setSelectedEntryID] = useState<string | null>(null);

  const requesting = useRef(false);
  // the slate load in flight, so a run of clicks along the strip cannot paint an earlier reply
  const loadingSlateID = useRef<string | null>(null);

  // Holding several entries is ordinary in a survivor pool, so the room offers all of them rather
  // than silently acting for whichever one came back first.
  const own_fantasy_entrys = getOwnEntries(fantasy_entrys, user_id);
  const openEntryID = selectedEntryID || viewing_fantasy_entry_id;
  const fantasy_entry = (openEntryID && fantasy_entrys && fantasy_entrys[openEntryID])
    || (own_fantasy_entrys.length ? own_fantasy_entrys[0] : null);

  // someone else's entry, opened from the league page: what it did, and nothing to choose
  const readOnly = !!fantasy_entry && fantasy_entry.user_id !== user_id;
  const runs = useRuns(readOnly && fantasy_entry ? [fantasy_entry.fantasy_entry_id] : []);

  const loadSlates = useCallback(() => {
    if (requesting.current) {
      return;
    }
    requesting.current = true;

    useClientAPI({
      class: 'fantasy_slate',
      function: 'loadGroupSlates',
      arguments: { fantasy_group_id },
    }).then((data) => {
      requesting.current = false;
      setLoadedSlates(true);

      if (!data || data.error || !data.fantasy_slates) {
        return;
      }

      dispatch(setDataKey({ key: 'fantasy_slates', value: data.fantasy_slates }));
    }).catch(() => {
      requesting.current = false;
      setLoadedSlates(true);
    });
  }, [fantasy_group_id, session_id, dispatch]);

  // quiet refreshes the slate on screen, so it keeps the page up and what it has if that fails
  const loadSlate = useCallback((fantasy_slate_id: string, quiet = false) => {
    setLoadingSlate(!quiet);
    setSlateFailed(false);
    loadingSlateID.current = fantasy_slate_id;

    useClientAPI({
      class: 'fantasy_slate',
      function: 'load',
      arguments: { fantasy_slate_id },
    }).then((data: SlateData) => {
      // a reply for a slate the strip has since moved off must not be painted
      if (loadingSlateID.current !== fantasy_slate_id) {
        return;
      }

      loadingSlateID.current = null;
      setLoadingSlate(false);

      if (!data || data.error) {
        if (!quiet) {
          setSlateData(null);
          setSlateFailed(true);
        }
        return;
      }

      setSlateData(data);
    }).catch(() => {
      if (loadingSlateID.current !== fantasy_slate_id) {
        return;
      }

      loadingSlateID.current = null;
      setLoadingSlate(false);
      if (!quiet) {
        setSlateData(null);
        setSlateFailed(true);
      }
    });
  }, [session_id]);

  useEffect(() => {
    loadSlates();
  }, [loadSlates]);

  const loadedSlateID = slateData ? slateData.fantasy_slate.fantasy_slate_id : null;

  useEffect(() => {
    // only the game list shows it
    if (!loadedSlateID || readOnly) {
      return undefined;
    }

    let current = true;

    setFutureValue(null);

    useClientAPI({
      class: 'fantasy_slate',
      function: 'getFutureValue',
      arguments: { fantasy_slate_id: loadedSlateID },
    }).then((data: { team_id_x_future_value?: {[team_id: string]: FutureValue}; error?: string }) => {
      if (current) {
        setFutureValue((data && !data.error && data.team_id_x_future_value) || false);
      }
    }).catch(() => {
      if (current) {
        setFutureValue(false);
      }
    });

    return () => {
      current = false;
    };
  }, [loadedSlateID, session_id, readOnly]);

  const handleClose = useCallback(() => setClosedSlateID(loadedSlateID), [loadedSlateID]);

  const ordered = Object.values(fantasy_slates || {}).sort((a, b) => +a.ordinal - +b.ordinal);

  // Which days already have a round behind them. Built once per slate rather than range tested per
  // day, because the eastern date costs an Intl read and a season is ~160 of each.
  const coveredDates = useMemo(() => {
    const covered: {[date: string]: boolean} = {};

    for (const row of Object.values(fantasy_slates || {})) {
      const range = getSlateEasternRange(row);

      if (range) {
        covered[range.first] = true;
      }
    }

    return covered;
  }, [fantasy_slates]);

  const eligibleDates = useMemo(() => {
    return getEligibleDates(fantasy_group, seasonDates);
  }, [fantasy_group, seasonDates]);

  const upcomingDates = useMemo(() => {
    return eligibleDates.filter((row) => !coveredDates[row]);
  }, [eligibleDates, coveredDates]);

  const selectedRange = getSlateEasternRange(ordered.find((row) => row.fantasy_slate_id === selectedSlateID));
  const selectedDate = selectedRange ? selectedRange.first : null;

  // ContentsWrapper holds this view back until the slice holds this league, so the group is ours
  const showDateBar = hasSurvivorDateBar(fantasy_group, seasonDates);

  // Hangs under the group nav bar, which sits at the header margin. getMarginTop reads the window,
  // so it is a hook -- it cannot be called from the branch below.
  const dateBarTop = getMarginTop() + getNavHeaderHeight();

  // Open on the one still accepting a selection, since that is the only one anyone can act on.
  // Falls back to the most recent, so a finished league still shows its last result. Only ever
  // chooses when nothing is chosen -- a broadcast must not move the strip under someone.
  useEffect(() => {
    if (selectedSlateID || !ordered.length) {
      return;
    }

    const open = ordered.find((row) => +row.locked === 0);

    setSelectedSlateID((open || ordered[ordered.length - 1]).fantasy_slate_id);
  }, [ordered, selectedSlateID]);

  useEffect(() => {
    if (selectedSlateID) {
      loadSlate(selectedSlateID);
    }
  }, [selectedSlateID, loadSlate]);

  // Broadcasts land in the store, so its row is the live one: a deadline can move while the page is
  // open, and the lock arrives there a minute after it passes.
  const liveSlate = loadedSlateID && fantasy_slates ? fantasy_slates[loadedSlateID] : null;
  const loadedBeforeLock = !!slateData && +slateData.fantasy_slate.locked === 0;
  const lockedSinceLoad = loadedBeforeLock && !!liveSlate && +liveSlate.locked === 1;

  // locking is also when a missed pick is made for an entry, which is not broadcast
  useEffect(() => {
    if (lockedSinceLoad && loadedSlateID && loadedSlateID === selectedSlateID) {
      loadSlate(loadedSlateID, true);
    }
  }, [lockedSinceLoad, loadedSlateID, selectedSlateID, loadSlate]);

  const used_team_ids = (fantasy_entry && slateData && slateData.fantasy_entry_id_x_used_team_ids[fantasy_entry.fantasy_entry_id]) || [];

  // this entry's selection on the open slate, which is also what the picker renders as chosen; a
  // cleared row has no team and is no selection
  const entry_selection = fantasy_entry && slateData
    ? Object.values(slateData.fantasy_selections).find((row) => row.fantasy_entry_id === fantasy_entry.fantasy_entry_id)
    : null;
  const own_selection = entry_selection && entry_selection.team_id ? entry_selection : null;

  // The api counts this slate's own pick as spent, which would disable the chosen tile and leave
  // no way to click it off. TeamsRemaining keeps the full list. Memoized on the ids themselves,
  // since a pick rewrites the list to the same teams and a new array rebuilds every row.
  const choosableKey = used_team_ids.filter((team_id) => !own_selection || team_id !== own_selection.team_id).join(',');
  const choosable_used_team_ids = useMemo(() => (choosableKey ? choosableKey.split(',') : []), [choosableKey]);

  if (!loadedSlates) {
    return <ClientSkeleton />;
  }

  if (!ordered.length) {
    return (
      <div style = {{ padding: 5, maxWidth: 1200, margin: 'auto' }}>
        <Paper title = 'Nothing to choose yet' style = {{ padding: 16 }}>
          <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
            The first round appears once the schedule for it is known.
          </Typography>
        </Paper>
      </div>
    );
  }

  const fantasy_slate = slateData ? { ...slateData.fantasy_slate, ...(liveSlate || {}) } : null;
  const locked = fantasy_slate ? +fantasy_slate.locked === 1 || !loadedBeforeLock || fantasy_slate.fantasy_slate_id === closedSlateID : true;

  // Merged rather than reloaded: select returns the one row it rewrote. The spent list swaps this
  // slate's old team for the new one, since a team is only spent while a row holds it.
  const handleSelected = (fantasy_selections: Fantasy.FantasySelections) => {
    setSlateData((prev) => {
      if (!prev) {
        return prev;
      }

      const next = { ...prev.fantasy_selections };
      let fantasy_entry_id: string | null = null;

      for (const fantasy_selection_id in fantasy_selections) {
        const row = fantasy_selections[fantasy_selection_id];

        // a duplicate the api soft deleted comes back empty
        if (!row || !row.fantasy_selection_id) {
          delete next[fantasy_selection_id];
          continue;
        }

        // the strip moved to another slate while this was in flight
        if (row.fantasy_slate_id !== prev.fantasy_slate.fantasy_slate_id) {
          return prev;
        }

        next[fantasy_selection_id] = row;
        fantasy_entry_id = row.fantasy_entry_id;
      }

      if (!fantasy_entry_id) {
        return { ...prev, fantasy_selections: next };
      }

      const ownTeamIDs = (rows: Fantasy.FantasySelections): string[] => Object.values(rows)
        .flatMap((row) => (row.fantasy_entry_id === fantasy_entry_id && row.team_id ? [row.team_id] : []));

      const before = ownTeamIDs(prev.fantasy_selections);
      const used = (prev.fantasy_entry_id_x_used_team_ids[fantasy_entry_id] || [])
        .filter((team_id) => !before.includes(team_id))
        .concat(ownTeamIDs(next));

      return {
        ...prev,
        fantasy_selections: next,
        fantasy_entry_id_x_used_team_ids: { ...prev.fantasy_entry_id_x_used_team_ids, [fantasy_entry_id]: used },
      };
    });
  };

  const alive = Object.values(fantasy_entrys || {}).filter((row) => +row.eliminated === 0).length;
  const total = Object.keys(fantasy_entrys || {}).length;

  return (
    // the date bar is fixed, so the room clears it itself -- the wrapper only clears the nav bar
    <div style = {{ padding: 5, paddingTop: showDateBar ? getDateBarHeight() + 5 : 5, maxWidth: 1200, margin: 'auto' }}>
      {
        readOnly && fantasy_entry ? (
          <div style = {{ marginBottom: compact ? 6 : 12 }}>
            <Typography type = 'caption' style = {{ display: 'block', color: theme.text.secondary }}>Viewing</Typography>
            <Typography type = 'h6'>{fantasy_entry.name}</Typography>
          </div>
        ) : ''
      }

      {
        !readOnly && own_fantasy_entrys.length > 1 ? (
          <div style = {{ display: compact ? 'flex' : 'block', alignItems: 'center', gap: 8, marginBottom: compact ? 6 : 12 }}>
            <Typography type = 'caption' style = {{ flexShrink: 0, color: theme.text.secondary }}>Choosing for</Typography>
            <div style = {{ display: 'flex', flexWrap: 'wrap', gap: compact ? 4 : 8, marginTop: compact ? 0 : 4 }}>
              {own_fantasy_entrys.map((row) => (
                <Button
                  key = {row.fantasy_entry_id}
                  value = {row.fantasy_entry_id}
                  title = {`${row.name}${+row.eliminated === 1 ? ' (out)' : ''}`}
                  ink = {!fantasy_entry || row.fantasy_entry_id !== fantasy_entry.fantasy_entry_id}
                  outline = {!!fantasy_entry && row.fantasy_entry_id === fantasy_entry.fantasy_entry_id}
                  buttonStyle = {choiceStyle}
                  onClick = {() => setSelectedEntryID(row.fantasy_entry_id)}
                />
              ))}
            </div>
          </div>
        ) : ''
      }

      {
        showDateBar ? (
          <DateBar
            dates = {eligibleDates}
            date = {selectedDate}
            disabledDates = {upcomingDates}
            top = {dateBarTop}
            onSelect = {(value) => {
              const slate = findSlateByDate(fantasy_slates, value);

              if (slate) {
                setSelectedSlateID(slate.fantasy_slate_id);
              }
            }}
          />
        ) : (
          <div style = {{ display: 'flex', flexWrap: 'wrap', gap: compact ? 4 : 8, marginBottom: compact ? 6 : 12 }}>
            {ordered.map((row) => (
              <Button
                key = {row.fantasy_slate_id}
                value = {row.fantasy_slate_id}
                title = {getSlateLabel(row)}
                ink = {row.fantasy_slate_id !== selectedSlateID}
                outline = {row.fantasy_slate_id === selectedSlateID}
                buttonStyle = {choiceStyle}
                onClick = {() => setSelectedSlateID(row.fantasy_slate_id)}
              />
            ))}
          </div>
        )
      }

      {
        slateFailed && selectedSlateID ? (
          <Paper style = {{ padding: 16 }}>
            <Typography type = 'body1' style = {{ color: theme.text.secondary, marginBottom: 8 }}>Could not load these games.</Typography>
            <Button title = 'Retry' value = 'retry' onClick = {() => loadSlate(selectedSlateID)} />
          </Paper>
        ) : ''
      }

      {
        !slateFailed && (loadingSlate || !slateData) ? <ClientSkeleton /> : ''
      }

      {
        !loadingSlate && slateData && fantasy_slate
          ? (
            <>
              <div style = {{ marginBottom: 12 }}>
                <Overview
                  fantasy_slate = {fantasy_slate}
                  fantasy_selection = {own_selection || null}
                  games = {slateData.games}
                  teams = {slateData.teams}
                  locked = {locked}
                  autoSelect = {+fantasy_group.auto_select === 1}
                  settling = {locked && loadedBeforeLock}
                  revivals = {+fantasy_group.survivor_revivals || 0}
                  alive = {alive}
                  total = {total}
                  hasEntry = {!!fantasy_entry}
                  readOnly = {readOnly}
                  // the api keeps a rival's row and blanks its team until the round locks
                  hiddenPick = {readOnly && !!entry_selection && !own_selection && +slateData.fantasy_slate.locked === 0}
                  eliminated = {!!fantasy_entry && +fantasy_entry.eliminated === 1}
                  usedCount = {used_team_ids.length}
                  showUsed = {showUsed}
                  onShowUsed = {() => setShowUsed(!showUsed)}
                  onClose = {handleClose}
                />
              </div>
              {
                showUsed && !readOnly ? (
                  <div style = {{ marginBottom: 12 }}>
                    <TeamsRemaining
                      teams = {slateData.teams}
                      used_team_ids = {used_team_ids}
                      total_teams = {slateData.total_teams}
                    />
                  </div>
                ) : ''
              }
              {
                readOnly && fantasy_entry ? <Run fantasy_entry = {fantasy_entry} data = {runs[fantasy_entry.fantasy_entry_id]} /> : (
                  <Slate
                    // a pick in flight belongs to the entry it was made for
                    key = {fantasy_entry ? fantasy_entry.fantasy_entry_id : 'none'}
                    fantasy_slate = {fantasy_slate}
                    fantasy_entry = {fantasy_entry}
                    games = {slateData.games}
                    teams = {slateData.teams}
                    game_id_x_game_outlook = {slateData.game_id_x_game_outlook}
                    team_id_x_team_summary = {slateData.team_id_x_team_summary || NO_SUMMARIES}
                    team_id_x_future_value = {futureValue}
                    used_team_ids = {choosable_used_team_ids}
                    selected_key = {own_selection && own_selection.team_id ? getRowKey(own_selection.game_id, own_selection.team_id) : null}
                    locked = {locked || !fantasy_entry || +fantasy_entry.eliminated === 1}
                    onSelected = {handleSelected}
                  />
                )
              }
            </>
          )
          : ''
      }
    </div>
  );
};

export { Client, ClientSkeleton };

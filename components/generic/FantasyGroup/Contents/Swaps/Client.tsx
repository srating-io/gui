'use client';

import { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setLoading } from '@/redux/features/loading-slice';
import { useClientAPI } from '@/components/clientAPI';
import { useNavigation } from '@/components/hooks/useNavigation';
import Blank from '@/components/generic/Blank';
import Loader from '@/components/generic/Ranking/Contents/Loader';
import { isReleased, isRotoScoring } from '@/components/helpers/FantasyScoring';
import {
  getHeldUntilMs,
  getSwapClosedReason,
  getSwapCloseMs,
  getSwapsLeft,
  getTakenPlayerIds,
} from '@/components/helpers/FantasySwap';
import {
  Button, Columns, LinearProgress, Modal, Paper, Slab, Tab, Tile, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { Dates } from '@esmalley/ts-utils';
import { Fantasy } from '@srating-io/types';
import { handleData } from '../../ReduxWrapper';
import PlayerPoolTable from '../Draft/PlayerPoolTable';
import { applyCareerActiveStats, getAvailablePlayerRows, getCareerActiveRowsByPlayerID, isPoolLoading } from '../Draft/shared';

type PoolRow = { player_team_season_id: string; name: string };

const NONE_EXCLUDED = new Set<string>();

const formatMs = (ms: number): string => Dates.format(new Date(ms), 'M jS @ g:i a');

const formatLeft = (left: number | null): string | number => (left === null ? 'No limit' : left);


/** Drop a player for one from the pool: choose who leaves, then who replaces them. */
const Client = ({ rankingGrant, rankingCareerActiveGrant }) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  const fantasy_group = useAppSelector((state) => state.fantasyGroupReducer.fantasy_group);
  const fantasy_entrys = useAppSelector((state) => state.fantasyGroupReducer.fantasy_entrys);
  const fantasy_entry_players = useAppSelector((state) => state.fantasyGroupReducer.fantasy_entry_players);
  const player_team_seasons = useAppSelector((state) => state.fantasyGroupReducer.player_team_seasons);
  const players = useAppSelector((state) => state.fantasyGroupReducer.players);
  const statistic_rankings = useAppSelector((state) => state.fantasyGroupReducer.fantasy_entry_player_statistic_rankings);
  const viewing_fantasy_entry_id = useAppSelector((state) => state.fantasyGroupReducer.fantasy_entry_id);
  const draft_stat_view = useAppSelector((state) => state.fantasyGroupReducer.draft_stat_view);
  const user_id = useAppSelector((state) => state.userReducer.user.user_id);
  const loadErrorKeys = useAppSelector((state) => state.rankingReducer.loadErrorKeys);
  const rankingData = useAppSelector((state) => state.cacheReducer.rankingData);
  const conferences = useAppSelector((state) => state.dictionaryReducer.conference);

  const [droppingId, setDroppingId] = useState<string | null>(null);
  const [adding, setAdding] = useState<PoolRow | null>(null);
  const [sending, setSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [doneMessage, setDoneMessage] = useState('');

  const my_fantasy_entrys = Object.values(fantasy_entrys).filter((row) => user_id && row.user_id === user_id);
  const fantasy_entry = my_fantasy_entrys.find((row) => row.fantasy_entry_id === viewing_fantasy_entry_id) || my_fantasy_entrys[0];
  const fantasy_entry_id = fantasy_entry ? fantasy_entry.fantasy_entry_id : '';

  const closedReason = getSwapClosedReason(fantasy_group);
  const canLoadPool = !closedReason && !!fantasy_entry_id;
  const loadingPool = isPoolLoading({ rankingData, loadErrorKeys, fantasy_group, draft_stat_view });

  const seasonPool = useMemo(() => {
    if (!canLoadPool) {
      return [];
    }

    const taken = getTakenPlayerIds({ fantasy_group, fantasy_entry_players, player_team_seasons, fantasy_entry_id });

    return getAvailablePlayerRows({
      rankingData,
      fantasy_group,
      excluded_player_team_season_ids: NONE_EXCLUDED,
      conferences,
    }).filter((row) => (
      'player_team_season_id' in row && row.player_team_season_id &&
      'player_id' in row && !taken.has(row.player_id as string)
    ));
  }, [canLoadPool, rankingData, fantasy_group, fantasy_entry_players, player_team_seasons, fantasy_entry_id, conferences]);

  const pool = useMemo(() => {
    if (draft_stat_view !== 'career_active') {
      return seasonPool;
    }

    return applyCareerActiveStats({
      rows: seasonPool,
      player_id_x_career_row: getCareerActiveRowsByPlayerID({ rankingData, fantasy_group }),
    });
  }, [seasonPool, draft_stat_view, rankingData, fantasy_group]);

  const getPlayer = (row: Fantasy.FantasyEntryPlayer) => {
    const player_team_season = player_team_seasons[row.player_team_season_id];

    return (player_team_season && players[player_team_season.player_id]) || null;
  };

  const getName = (row: Fantasy.FantasyEntryPlayer): string => {
    const player = getPlayer(row);

    return player ? `${player.first_name || ''} ${player.last_name}`.trim() : 'Unknown';
  };

  const roster = Object.values(fantasy_entry_players)
    .filter((row) => row.fantasy_entry_id === fantasy_entry_id && !isReleased(row))
    .sort((a, b) => getName(a).localeCompare(getName(b)));

  // a broadcast can take the chosen player off the roster, from another tab say
  const dropping = roster.find((row) => row.fantasy_entry_player_id === droppingId) || null;

  const left = getSwapsLeft({ fantasy_group, fantasy_entry_players, fantasy_entry_id });
  const isOut = left.season === 0 || left.week === 0;
  const closes = getSwapCloseMs(fantasy_group);

  const rating_x_entry_player_id: { [fantasy_entry_player_id: string]: number } = {};

  if (!isRotoScoring(fantasy_group.draft_scoring_terminology_id)) {
    for (const row of Object.values(statistic_rankings)) {
      rating_x_entry_player_id[row.fantasy_entry_player_id] = +(row.rating || 0);
    }
  }

  const handleEntry = (id: string) => {
    setDroppingId(null);
    setErrorMessage('');
    setDoneMessage('');
    navigation.fantasyGroupView({ view: 'swaps', fantasy_entry_id: id });
  };

  const handleDrop = (id: string) => {
    setDroppingId(id === droppingId ? null : id);
    setErrorMessage('');
    setDoneMessage('');
  };

  const handleAdd = (row: object) => {
    setDoneMessage('');

    if (isOut) {
      return;
    }

    if (!dropping) {
      setErrorMessage('Choose who to drop first.');
      return;
    }

    setErrorMessage('');
    setAdding(row as PoolRow);
  };

  const handleSwap = () => {
    if (sending || !dropping || !adding) {
      return;
    }

    const message = `${adding.name} is on your roster, in place of ${getName(dropping)}.`;

    setSending(true);
    dispatch(setLoading(true));

    useClientAPI({
      class: 'fantasy_entry_player',
      function: 'swap',
      arguments: {
        fantasy_entry_player_id: dropping.fantasy_entry_player_id,
        player_team_season_id: adding.player_team_season_id,
      },
    }).then((data) => {
      setSending(false);
      dispatch(setLoading(false));
      setAdding(null);

      if (!data || data.error) {
        setErrorMessage(data?.error || 'Could not make that swap, please try again.');
        return;
      }

      setDroppingId(null);
      setDoneMessage(message);
      handleData({ dispatch, data });
    }).catch((err) => {
      console.log(err);
      setSending(false);
      dispatch(setLoading(false));
      setAdding(null);
      setErrorMessage('Could not make that swap, please try again.');
    });
  };


  const getRosterTile = (row: Fantasy.FantasyEntryPlayer): React.JSX.Element => {
    const id = row.fantasy_entry_player_id;
    const held = getHeldUntilMs(row, fantasy_group);
    const isDropping = !!dropping && dropping.fantasy_entry_player_id === id;
    const details: string[] = [];

    if (id in rating_x_entry_player_id) {
      details.push(`${rating_x_entry_player_id[id]} points`);
    }

    if (held !== null) {
      details.push(`Stays until ${formatMs(held)}`);
    }

    return (
      <Tile
        key = {id}
        primary = {getName(row)}
        secondary = {details.join(' · ')}
        style = {isDropping ? { outline: `2px solid ${theme.info.main}` } : {}}
        buttons = {held === null && !isOut ? [
          <Button key = 'drop' ink title = {isDropping ? 'Keep' : 'Drop'} value = {id} onClick = {() => handleDrop(id)} />,
        ] : []}
      />
    );
  };

  const getPool = () => {
    if (loadingPool) {
      return (
        <div style = {{ display: 'flex', justifyContent: 'center', height: 40, alignItems: 'center' }}>
          <LinearProgress color = {theme.secondary.main} containerStyle={{ width: '50%' }} />
        </div>
      );
    }

    return (
      <PlayerPoolTable
        seasonPool = {seasonPool}
        pool = {pool}
        handleRowClick = {handleAdd}
        sessionStoragePrefix = 'FANTASY.SWAPS'
        openPlayerInNewTab
      />
    );
  };

  const getContents = () => {
    if (!fantasy_entry) {
      return <Blank text = 'You do not have an entry in this league.' />;
    }

    if (closedReason) {
      return <Blank text = {closedReason} />;
    }

    return (
      <>
        <Loader organization_id={fantasy_group.organization_id} division_id={fantasy_group.division_id} season = {fantasy_group.season} view = 'player' career={0} career_active={0} grant={rankingGrant} />
        <Loader organization_id={fantasy_group.organization_id} division_id={fantasy_group.division_id} season = {fantasy_group.season} view = 'player' career={0} career_active={1} grant={rankingCareerActiveGrant} />

        {
          my_fantasy_entrys.length > 1 ?
            <div style = {{ textAlign: 'center' }}>
              {my_fantasy_entrys.map((row) => (
                <Tab key = {row.fantasy_entry_id} title = {row.name} value = {row.fantasy_entry_id} selected = {row.fantasy_entry_id === fantasy_entry_id} onClick = {() => handleEntry(row.fantasy_entry_id)} />
              ))}
            </div>
            : ''
        }

        <Paper style = {{ padding: 16, marginBottom: 20 }}>
          <Columns numberOfColumns = {3} breakPoint = {600}>
            <Slab label = 'Swaps left this week' primary = {formatLeft(left.week)} info = {left.week === null ? undefined : 'Resets on Monday, Eastern time'} />
            <Slab label = 'Swaps left this season' primary = {formatLeft(left.season)} />
            <Slab label = 'Swaps close' primary = {closes === null ? 'When the league ends' : formatMs(closes)} />
          </Columns>
        </Paper>

        <Typography type = 'h6'>Who is leaving?</Typography>
        {
          isOut ?
            <Typography type = 'body2' style = {{ color: theme.text.secondary }}>
              {`You have used all of your swaps for ${left.season === 0 ? 'the season' : 'this week'}.`}
            </Typography>
            : ''
        }
        <Columns numberOfColumns = {2} breakPoint = {600} style = {{ gap: 10, marginBottom: 20 }}>
          {roster.map(getRosterTile)}
        </Columns>

        <Typography type = 'h6'>{dropping ? `Who replaces ${getName(dropping)}?` : 'Available players'}</Typography>
        {errorMessage ? <Typography type = 'body2' style = {{ color: theme.error.main }}>{errorMessage}</Typography> : ''}
        {doneMessage ? <Typography type = 'body2' style = {{ color: theme.success.main }}>{doneMessage}</Typography> : ''}
        {getPool()}
      </>
    );
  };

  return (
    <div style = {{ padding: 5 }}>
      <div style = {{ textAlign: 'center' }}>
        <Button ink value = 'view-league' title = 'View league' onClick = {() => navigation.fantasyGroupView({ view: 'home' })} />
      </div>
      {getContents()}
      <Modal open = {!!adding && !!dropping} onClose = {() => setAdding(null)}>
        <Typography type = 'h6'>Make this swap?</Typography>
        <Typography type = 'body1'>{`Drop ${dropping ? getName(dropping) : ''} and add ${adding ? adding.name : ''}.`}</Typography>
        <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
          Your roster changes right away, and a game counts for whoever has the player at tip-off. You keep the points already earned. Standings update at 6 am Eastern.
        </Typography>
        <div style = {{ display: 'flex', justifyContent: 'space-between' }}>
          <Button value = 'cancel' title = 'Cancel' ink onClick = {() => setAdding(null)} />
          <Button value = 'swap' title = {sending ? 'Swapping...' : 'Swap'} disabled = {sending} onClick = {handleSwap} />
        </div>
      </Modal>
    </div>
  );
};

export { Client };

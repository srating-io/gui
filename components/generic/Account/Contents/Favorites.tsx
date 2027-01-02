'use client';

import React, { useEffect, useState } from 'react';
import DeleteIcon from '@esmalley/react-material-icons/Delete';
import Chip from '@/components/generic/Chip';
import {
  IconButton, Inputs, Table, Tbody, Td, Thead, Tooltip, Tr, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';
import { useClientAPI } from '@/components/clientAPI';
import TeamSearch from '@/components/generic/FantasyGroup/Contents/Draft/TeamSearch';
import HelperTeam from '@/components/helpers/Team';
import Organization from '@/components/helpers/Organization';
import Division from '@/components/helpers/Division';
import { setPlayerIds, setTeamIds } from '@/redux/features/favorite-slice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';

// a team id is shared across sports, so the sport only narrows the search
const SPORTS = [
  { label: 'College basketball', organization_id: Organization.getCBBID(), division_id: Division.getD1() },
  { label: 'College football', organization_id: Organization.getCFBID(), division_id: Division.getFBS() },
  { label: 'NBA', organization_id: Organization.getNBAID(), division_id: Division.getNBA() },
];

/**
 * The signed in user's favorite teams and players: add a team by search, remove either. A favorite
 * team playing in a game is the side its scouting report is read from.
 */
const Favorites = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const team_ids = useAppSelector((state) => state.favoriteReducer.team_ids);
  const player_ids = useAppSelector((state) => state.favoriteReducer.player_ids);

  const [sport, setSport] = useState(SPORTS[0]);
  const [teams, setTeams] = useState<General.Teams>({});
  const [players, setPlayers] = useState<General.Players>({});
  const [updating, setUpdating] = useState(false);

  const inputHandler = new Inputs();

  const teamKey = team_ids.join(',');
  const playerKey = player_ids.join(',');

  useEffect(() => {
    if (!teamKey) {
      return;
    }
    useClientAPI({ class: 'team', function: 'read', arguments: { team_id: teamKey.split(',') } })
      .then((rows) => setTeams(rows || {}))
      .catch(() => setTeams({}));
  }, [teamKey]);

  useEffect(() => {
    if (!playerKey) {
      return;
    }
    useClientAPI({ class: 'player', function: 'read', arguments: { player_id: playerKey.split(',') } })
      .then((rows) => setPlayers(rows || {}))
      .catch(() => setPlayers({}));
  }, [playerKey]);

  // updateFavorite toggles, so adding an existing favorite would remove it
  const toggle = (args: { team_id?: string; player_id?: string }) => {
    if (updating) {
      return;
    }
    setUpdating(true);

    useClientAPI({ class: 'favorite', function: 'updateFavorite', arguments: args })
      .then((favorite) => {
        // always write the lists back, an emptied one included
        dispatch(setTeamIds((favorite && favorite.json_team_ids) || []));
        dispatch(setPlayerIds((favorite && favorite.json_player_ids) || []));
        setUpdating(false);
      })
      .catch(() => setUpdating(false));
  };

  const handleAdd = (team_id: string | null) => {
    if (team_id && !team_ids.includes(team_id)) {
      toggle({ team_id });
    }
  };

  const headStyle: React.CSSProperties = {
    padding: '4px 6px',
    whiteSpace: 'nowrap',
    backgroundColor: theme.mode === 'light' ? theme.grey[200] : theme.grey[900],
  };

  const getStripe = (index: number) => {
    if (theme.mode === 'light') {
      return index % 2 === 0 ? theme.grey[200] : theme.grey[300];
    }
    return index % 2 === 0 ? theme.grey[800] : theme.grey[900];
  };

  const removeButton = (label: string, onClick: () => void) => (
    <Tooltip text = {`Remove ${label}`} position = 'top'>
      <IconButton value = 'remove' onClick = {onClick} icon = {<DeleteIcon style = {{ fontSize: 20, color: theme.error.main }} />} />
    </Tooltip>
  );

  return (
    <div style = {{ maxWidth: 700, margin: '20px auto', padding: '0px 10px', textAlign: 'left' }}>
      <Typography type = 'h6'>Favorite teams</Typography>
      <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 12 }}>
        A favorite team playing in a game is the side its scouting report is read from.
      </Typography>

      <div style = {{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
        {SPORTS.map((option) => (
          <Chip key = {option.organization_id} title = {option.label} value = {option.organization_id} filled = {option.organization_id === sport.organization_id} onClick = {() => setSport(option)} />
        ))}
      </div>
      <div style = {{ maxWidth: 400, marginBottom: 16 }}>
        <TeamSearch
          key = {sport.organization_id}
          inputHandler = {inputHandler}
          organization_id = {sport.organization_id}
          division_id = {sport.division_id}
          handleSelect = {handleAdd}
          clearOnSelect
        />
      </div>

      {team_ids.length ? (
        <Table>
          <Thead>
            <Tr>
              <Td style = {headStyle}>Team</Td>
              <Td style = {{ ...headStyle, width: 40 }}></Td>
            </Tr>
          </Thead>
          <Tbody>
            {team_ids.map((team_id, index) => {
              const team = teams[team_id];
              const name = team ? new HelperTeam({ team }).getName() : '...';
              return (
                <Tr key = {team_id} style = {{ backgroundColor: getStripe(index) }}>
                  <Td style = {{ padding: '6px' }}>{name}</Td>
                  <Td style = {{ padding: '0px 6px' }}>{removeButton(name, () => toggle({ team_id }))}</Td>
                </Tr>
              );
            })}
          </Tbody>
        </Table>
      ) : <Typography type = 'body2' style = {{ color: theme.text.secondary }}>No favorite teams yet. Search above to add one.</Typography>}

      <Typography type = 'h6' style = {{ marginTop: 32 }}>Favorite players</Typography>
      <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 12 }}>
        Add a player with the heart on their page.
      </Typography>

      {player_ids.length ? (
        <Table>
          <Thead>
            <Tr>
              <Td style = {headStyle}>Player</Td>
              <Td style = {{ ...headStyle, width: 40 }}></Td>
            </Tr>
          </Thead>
          <Tbody>
            {player_ids.map((player_id, index) => {
              const player = players[player_id];
              const name = player ? [player.first_name, player.last_name].filter(Boolean).join(' ') : '...';
              return (
                <Tr key = {player_id} style = {{ backgroundColor: getStripe(index) }}>
                  <Td style = {{ padding: '6px' }}>{name}</Td>
                  <Td style = {{ padding: '0px 6px' }}>{removeButton(name, () => toggle({ player_id }))}</Td>
                </Tr>
              );
            })}
          </Tbody>
        </Table>
      ) : <Typography type = 'body2' style = {{ color: theme.text.secondary }}>No favorite players.</Typography>}
    </div>
  );
};

export default Favorites;

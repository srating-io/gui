'use client';

import { useState } from 'react';
import SearchIcon from '@esmalley/react-material-icons/Search';
import Team from '@/components/helpers/Team';
import { Inputs, TextInput, Typography, useTheme } from '@esmalley/react-material-ui';
import type { BracketProjectionData } from '../load.server';
import ConferenceBids from './ConferenceBids';
import TeamTable from './TeamTable';

/**
 * The whole seed list, searchable, under the number of bids each conference gets.
 */
const Field = ({ data, path }: { data: BracketProjectionData; path: string; }) => {
  const theme = useTheme();
  const inputHandler = new Inputs();
  const [search, setSearch] = useState('');
  const [conference_id, setConferenceID] = useState<string | null>(null);

  const { field } = data.projection;
  const conference_id_x_bids: { [conference_id: string]: number } = {};

  for (const row of field) {
    if (row.conference_id) {
      conference_id_x_bids[row.conference_id] = (conference_id_x_bids[row.conference_id] || 0) + 1;
    }
  }

  const conferences = Object.entries(conference_id_x_bids)
    .map(([id, bids]) => ({ conference_id: id, name: data.conference_id_x_code[id] || 'Unknown', bids }))
    .sort((a, b) => b.bids - a.bids || a.name.localeCompare(b.name));

  const terms = search.toLowerCase().trim().split(/\s+/).filter(Boolean);

  const rows = field.filter((row) => {
    const team = data.teams[row.team_id];
    // the full name too, so "north carolina state" finds N.C. State
    const text = [new Team({ team }).getName(), team.name, data.conference_id_x_code[row.conference_id || '']].join(' ').toLowerCase();

    return terms.every((term) => text.includes(term));
  });

  return (
    <div style = {{ maxWidth: 1100, margin: '0 auto' }}>
      <Typography type = 'h6' style = {{ marginTop: 20 }}>Bids by conference</Typography>
      <Typography type = 'caption' style = {{ color: theme.text.secondary }}>Select a conference to highlight its teams.</Typography>
      <ConferenceBids conferences = {conferences} selected = {conference_id} onSelect = {setConferenceID} />
      <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0px 8px 0px' }}>
        <Typography type = 'h6'>Seed list</Typography>
        <div style = {{ width: 200 }}>
          <TextInput
            inputHandler = {inputHandler}
            value = {search}
            placeholder = 'Search'
            onChange = {(value) => setSearch(String(value || ''))}
            icon = {<SearchIcon style = {{ fontSize: 20 }} />}
            variant = 'filled'
            showError = {false}
            transformPlaceholder = {false}
            placeholderStyle = {{ top: 7 }}
            style = {{ borderRadius: '4px', height: 32, maxHeight: 32, paddingTop: '7px' }}
          />
        </div>
      </div>
      {rows.length ?
        <TeamTable rows = {rows} data = {data} path = {path} sortKey = 'FIELD' groupBySeed highlight_conference_id = {conference_id} /> :
        <Typography type = 'body2' style = {{ padding: 20, textAlign: 'center', color: theme.text.secondary }}>No team in the field matches that search.</Typography>}
    </div>
  );
};

export default Field;

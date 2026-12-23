'use client';

import { useState } from 'react';
import SearchIcon from '@esmalley/react-material-icons/Search';
import { Button, Inputs, TextInput, useWindowDimensions } from '@esmalley/react-material-ui';
import ConferenceChips from '@/components/generic/ConferenceChips';
import ConferencePicker from '@/components/generic/ConferencePicker';
import GamesFilterPicker from '@/components/generic/Games/GamesFilterPicker';
import { getBreakPoint } from '@/components/generic/DateBar';

/**
 * The games page's conference and top 25/50 pickers, so they read the same here as there, plus the
 * search and grouping a slate this long needs. Hiding spent teams is in the nav bar's settings.
 */
const FilterBar = (
  {
    search,
    onSearch,
    groupBy,
    onGroupBy,
  }:
  {
    search: string;
    onSearch: (value: string) => void;
    groupBy: 'day' | 'conference';
    onGroupBy: (value: 'day' | 'conference') => void;
  },
) => {
  const { width } = useWindowDimensions();
  // a phone gives the search a line of its own under the pickers
  const compact = width < getBreakPoint();
  const groupStyle: React.CSSProperties = compact ? { minWidth: 64, height: 32, padding: '0px 8px', fontSize: 13 } : {};

  const [inputHandler] = useState(() => new Inputs());

  return (
    <>
      <div style = {{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, margin: '4px 0px 8px 0px' }}>
        <ConferencePicker />
        <GamesFilterPicker />
        <div style = {{ flex: compact ? '1 1 100%' : '1 1 140px', maxWidth: compact ? undefined : 360, order: compact ? 1 : 0 }}>
          <TextInput
            inputHandler = {inputHandler}
            placeholder = 'Search team'
            variant = 'filled'
            clear
            showError = {false}
            transformPlaceholder = {false}
            icon = {<SearchIcon style = {{ fontSize: 20 }} />}
            style = {{ borderRadius: 5, height: 40 }}
            value = {search}
            onChange = {(value) => onSearch(String(value ?? ''))}
          />
        </div>
        <div style = {{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
          <Button value = 'day' title = 'By day' ink = {groupBy !== 'day'} outline = {groupBy === 'day'} buttonStyle = {groupStyle} onClick = {() => onGroupBy('day')} />
          <Button value = 'conference' title = {compact ? 'By conf.' : 'By conference'} ink = {groupBy !== 'conference'} outline = {groupBy === 'conference'} buttonStyle = {{ minWidth: 120, ...groupStyle }} onClick = {() => onGroupBy('conference')} />
        </div>
      </div>
      <div style = {{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}><ConferenceChips /></div>
    </>
  );
};

export default FilterBar;

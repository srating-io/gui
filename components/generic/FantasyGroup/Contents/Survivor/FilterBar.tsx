'use client';

import { useState } from 'react';
import SearchIcon from '@esmalley/react-material-icons/Search';
import { Button, Inputs, Switch, TextInput } from '@esmalley/react-material-ui';
import ConferencePicker from '@/components/generic/ConferencePicker';
import StatusPicker from '@/components/generic/StatusPicker';
import GamesFilterPicker from '@/components/generic/Games/GamesFilterPicker';
import RankPicker from '@/components/generic/RankPicker';
import { useAppSelector } from '@/redux/hooks';

const RANK_LABELS: {[key: string]: string} = {
  rank: 'sRating',
  ap_rank: 'AP',
  elo_rank: 'sRating Elo',
  coaches_rank: 'Coaches',
};

/**
 * The games page's own pickers, so conference, status, top 25/50 and rank read the same here as
 * there, plus what only a survivor slate needs: search, hiding spent teams, and the grouping.
 */
const FilterBar = (
  {
    search,
    onSearch,
    hideUsed,
    onHideUsed,
    groupBy,
    onGroupBy,
  }:
  {
    search: string;
    onSearch: (value: string) => void;
    hideUsed: boolean;
    onHideUsed: (value: boolean) => void;
    groupBy: 'day' | 'conference';
    onGroupBy: (value: 'day' | 'conference') => void;
  },
) => {
  const rankKey = useAppSelector((state) => state.displayReducer.rank);
  const [rankPickerOpen, setRankPickerOpen] = useState(false);
  const [inputHandler] = useState(() => new Inputs());

  return (
    <div style = {{ marginBottom: 8 }}>
      <div style = {{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4 }}>
        <ConferencePicker />
        <StatusPicker />
        <GamesFilterPicker />
        <Button
          value = 'rank'
          title = {`Rank: ${RANK_LABELS[rankKey] || 'sRating'}`}
          ink
          onClick = {() => setRankPickerOpen(true)}
        />
        <RankPicker open = {rankPickerOpen} openHandler = {() => setRankPickerOpen(true)} closeHandler = {() => setRankPickerOpen(false)} />
      </div>
      <div style = {{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginTop: 4 }}>
        <div style = {{ flex: '1 1 220px', maxWidth: 360 }}>
          <TextInput
            inputHandler = {inputHandler}
            placeholder = 'Search team'
            variant = 'filled'
            clear
            icon = {<SearchIcon style = {{ fontSize: 20 }} />}
            style = {{ borderRadius: 5 }}
            value = {search}
            onChange = {(value) => onSearch(String(value ?? ''))}
          />
        </div>
        <Switch label = 'Hide used' value = {hideUsed} onChange = {onHideUsed} />
        <div style = {{ display: 'flex', gap: 4 }}>
          <Button value = 'day' title = 'By day' ink = {groupBy !== 'day'} onClick = {() => onGroupBy('day')} />
          <Button value = 'conference' title = 'By conference' ink = {groupBy !== 'conference'} onClick = {() => onGroupBy('conference')} />
        </div>
      </div>
    </div>
  );
};

export default FilterBar;

'use client';

import { useState } from 'react';
import SentimentVeryDissatisfiedIcon from '@esmalley/react-material-icons/SentimentVeryDissatisfied';
import { Button, Paper, Switch, Typography, useTheme } from '@esmalley/react-material-ui';
import Blank from '@/components/generic/Blank';
import OptionPicker, { optionType } from '@/components/generic/OptionPicker';
import { useNavigation } from '@/components/hooks/useNavigation';
import FantasyHome, { LeagueFilters, LeagueSort } from '@/components/helpers/FantasyHome';
import { LEAGUE_LIST_ANCHOR } from './Hero';
import LeagueTile from './LeagueTile';
import { AccountGate } from './useAccountGate';


const INITIAL_LIMIT = 10;

const FEE_OPTIONS: optionType[] = [
  { value: 'all', label: 'Any fee' },
  { value: 'free', label: 'Free' },
  { value: 'paid', label: 'Entry fee' },
];

const SORT_OPTIONS: optionType[] = [
  { value: 'start', label: 'Starting soon' },
  { value: 'entries', label: 'Most entries' },
  { value: 'pool', label: 'Biggest pool' },
];

const LeagueList = (
  {
    fantasyHome,
    gate,
  }:
  {
    fantasyHome: FantasyHome;
    gate: AccountGate;
  },
) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const [filters, setFilters] = useState<LeagueFilters>({ mode: 'all', fee: 'all', openOnly: false, sort: 'start' });
  const [limit, setLimit] = useState(INITIAL_LIMIT);

  const modes = fantasyHome.getModes();
  const rows = fantasyHome.getListRows(filters);
  const showModeFilter = modes.length > 1;

  const setFilter = (next: Partial<LeagueFilters>) => {
    setFilters({ ...filters, ...next });
    setLimit(INITIAL_LIMIT);
  };

  const modeOptions: optionType[] = [
    { value: 'all', label: 'All modes' },
    ...modes.map((mode) => ({ value: mode.code, label: mode.label })),
  ];

  const getPicker = (options: optionType[], selected: string, onPick: (value: string) => void) => {
    const current = options.find((option) => option.value === selected) || options[0];

    return (
      <OptionPicker
        buttonName = {current.label}
        options = {options}
        selected = {[current.value]}
        isRadio = {true}
        actionHandler = {(value) => onPick(String(value))}
      />
    );
  };

  const getControls = () => {
    return (
      <div style = {{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        {showModeFilter ? getPicker(modeOptions, filters.mode, (value) => setFilter({ mode: value as LeagueFilters['mode'] })) : null}
        {getPicker(FEE_OPTIONS, filters.fee, (value) => setFilter({ fee: value as LeagueFilters['fee'] }))}
        {getPicker(SORT_OPTIONS, filters.sort, (value) => setFilter({ sort: value as LeagueSort }))}
        <div style = {{ marginLeft: 'auto' }}>
          <Switch label = 'Open to join' labelPlacement = 'end' value = {filters.openOnly} onChange = {(openOnly) => setFilter({ openOnly })} />
        </div>
      </div>
    );
  };

  const getRows = () => {
    if (!rows.length) {
      const isFiltered = filters.mode !== 'all' || filters.fee !== 'all' || filters.openOnly;

      return (
        <div style = {{ textAlign: 'center' }}>
          <Blank
            icon = {<SentimentVeryDissatisfiedIcon style = {{ fontSize: 24 }} />}
            text = {isFiltered ? 'No public leagues match these filters' : 'No public leagues yet this season'}
          />
          <div style = {{ display: 'flex', justifyContent: 'center', gap: 8 }}>
            {isFiltered ? <Button title = 'Clear filters' value = 'clear' ink onClick = {() => setFilter({ mode: 'all', fee: 'all', openOnly: false })} /> : null}
            <Button
              title = 'Create one'
              value = 'create'
              ink
              onClick = {() => gate('Account required to create a fantasy league', () => navigation.fantasyView({ view: 'create' }))}
            />
          </div>
        </div>
      );
    }

    return (
      <>
        {rows.slice(0, limit).map((row) => (
          <LeagueTile
            key = {row.fantasy_group.fantasy_group_id}
            row = {row}
            gate = {gate}
            showMode = {showModeFilter && filters.mode === 'all'}
          />
        ))}
        <div style = {{ textAlign: 'right' }}>
          {
            rows.length > limit ?
              <Button value = 'view-all' title = {`View all (${rows.length})`} ink onClick = {() => setLimit(Infinity)} />
              : null
          }
          {
            limit === Infinity && rows.length > INITIAL_LIMIT ?
              <Button value = 'show-less' title = 'Show less' ink onClick = {() => setLimit(INITIAL_LIMIT)} />
              : null
          }
        </div>
      </>
    );
  };

  return (
    <div id = {LEAGUE_LIST_ANCHOR} style = {{ marginTop: 20, scrollMarginTop: 100 }}>
      <Typography type = 'h6'>Public leagues</Typography>
      <Paper style = {{ padding: 16 }}>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 8 }}>
          Leagues run by other players that anyone can join. Private leagues only show up for the people invited to them.
        </Typography>
        {getControls()}
        {getRows()}
      </Paper>
    </div>
  );
};

export default LeagueList;

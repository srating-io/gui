'use client';

import { useState } from 'react';
import SentimentVeryDissatisfiedIcon from '@esmalley/react-material-icons/SentimentVeryDissatisfied';
import { Button, Chip, Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import Blank from '@/components/generic/Blank';
import { useNavigation } from '@/components/hooks/useNavigation';
import FantasyHome, { LeagueFilters } from '@/components/helpers/FantasyHome';
import { LEAGUE_LIST_ANCHOR } from './Hero';
import LeagueTile from './LeagueTile';
import { AccountGate } from './useAccountGate';


const INITIAL_LIMIT = 10;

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
  const [filters, setFilters] = useState<LeagueFilters>({ mode: 'all', fee: 'all', openOnly: false });
  const [limit, setLimit] = useState(INITIAL_LIMIT);

  const modes = fantasyHome.getModes();
  const rows = fantasyHome.getListRows(filters);
  const showModeFilter = modes.length > 1;

  const setFilter = (next: Partial<LeagueFilters>) => {
    setFilters({ ...filters, ...next });
    setLimit(INITIAL_LIMIT);
  };

  const chipStyle = { margin: '0px 6px 6px 0px' };

  const getChips = () => {
    const chips: React.JSX.Element[] = [];

    if (showModeFilter) {
      chips.push(
        <Chip key = 'mode-all' value = 'all' title = 'All' filled = {filters.mode === 'all'} style = {chipStyle} onClick = {() => setFilter({ mode: 'all' })} />,
      );

      for (const mode of modes) {
        chips.push(
          <Chip
            key = {`mode-${mode.code}`}
            value = {mode.code}
            title = {mode.label}
            filled = {filters.mode === mode.code}
            style = {chipStyle}
            onClick = {() => setFilter({ mode: filters.mode === mode.code ? 'all' : mode.code })}
          />,
        );
      }

      chips.push(<span key = 'divider-mode' style = {{ width: 12 }} />);
    }

    // clicking the selected fee again clears it, so there is no third "any fee" chip to read past
    chips.push(
      <Chip key = 'fee-free' value = 'free' title = 'Free' filled = {filters.fee === 'free'} style = {chipStyle} onClick = {() => setFilter({ fee: filters.fee === 'free' ? 'all' : 'free' })} />,
      <Chip key = 'fee-paid' value = 'paid' title = 'Entry fee' filled = {filters.fee === 'paid'} style = {chipStyle} onClick = {() => setFilter({ fee: filters.fee === 'paid' ? 'all' : 'paid' })} />,
      <span key = 'divider-fee' style = {{ width: 12 }} />,
      <Chip key = 'open' value = 'open' title = 'Open to join' filled = {filters.openOnly} style = {chipStyle} onClick = {() => setFilter({ openOnly: !filters.openOnly })} />,
    );

    return <div style = {{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>{chips}</div>;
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
        {getChips()}
        {getRows()}
      </Paper>
    </div>
  );
};

export default LeagueList;

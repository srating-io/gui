'use client';

import React, { useEffect } from 'react';

import { seed, setDataKey } from '@/redux/features/fantasy_group-slice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { ToggleGroup } from '@esmalley/react-material-ui';
import { isPreSeasonPool } from './shared';


/**
 * Season stats or active career stats, for both draft tables.
 *
 * Shared so the draft zone and the pre-draft list cannot disagree about which one is showing, and
 * so the preseason default below is decided in one place. Takes the pool rather than building its
 * own -- that is a deep clone and the table calling this already holds one.
 */
const StatViewSwitch = ({ rows, style = { marginBottom: 10 } }: { rows: object[]; style?: React.CSSProperties }) => {
  const dispatch = useAppDispatch();

  const draft_stat_view = useAppSelector((state) => state.fantasyGroupReducer.draft_stat_view);

  // Drafts mostly happen before a ball is thrown, and the preseason ranking run leaves every stat
  // at zero, so open on career rather than on a table of nothing. Only while unset -- once this
  // has a value, including one the user picked, it is never overridden.
  useEffect(() => {
    if (draft_stat_view || !rows.length) {
      return;
    }

    dispatch(seed({ draft_stat_view: isPreSeasonPool(rows) ? 'career_active' : 'season' }));
  }, [draft_stat_view, rows, dispatch]);

  return (
    <ToggleGroup
      fullWidth
      options = {[{ value: 'season', label: 'Season' }, { value: 'career_active', label: 'Career' }]}
      value = {draft_stat_view === 'career_active' ? 'career_active' : 'season'}
      onChange = {(value) => dispatch(setDataKey({ key: 'draft_stat_view', value }))}
      ariaLabel = 'Stats shown'
      style = {{ width: '100%', maxWidth: 300, margin: 'auto', ...style }}
      buttonStyle = {{ fontSize: '0.75rem', minHeight: 28 }}
    />
  );
};

export default StatViewSwitch;

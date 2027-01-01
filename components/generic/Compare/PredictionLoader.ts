'use client';

import { useEffect } from 'react';

import { useClientAPI } from '@/components/clientAPI';
import { setDataKey } from '@/redux/features/compare-slice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';

const PredictionLoader = (
  { organization_id, division_id, season }:
  { organization_id: string; division_id: string; season: number; },
) => {
  const dispatch = useAppDispatch();

  const home_team_id = useAppSelector((state) => state.compareReducer.home_team_id);
  const away_team_id = useAppSelector((state) => state.compareReducer.away_team_id);
  const neutral_site = useAppSelector((state) => state.compareReducer.neutral_site);

  useEffect(() => {
    if (!home_team_id || !away_team_id) {
      return undefined;
    }

    // a swap or another team makes this answer the wrong one
    let stale = false;

    dispatch(setDataKey({ key: 'predictionsLoading', value: true }));

    useClientAPI({
      class: 'prediction',
      function: 'compare',
      arguments: {
        organization_id,
        division_id,
        season,
        home_team_id,
        away_team_id,
        neutral_site,
      },
    }).then((response) => {
      if (!stale) {
        dispatch(setDataKey({ key: 'predictions', value: response || {} }));
      }
    }).catch(() => {
      if (!stale) {
        dispatch(setDataKey({ key: 'predictions', value: {} }));
      }
    }).finally(() => {
      if (!stale) {
        dispatch(setDataKey({ key: 'predictionsLoading', value: false }));
      }
    });

    return () => {
      stale = true;
    };
  }, [dispatch, organization_id, division_id, season, home_team_id, away_team_id, neutral_site]);

  return null;
};

export default PredictionLoader;

'use client';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/compare-slice';
import StatsGraph from './StatsGraph';
import RankingGraph from './RankingGraph';
import { Chip } from '@esmalley/react-material-ui';

const Client = (
  { statistic_rankings, league_statistic_rankings }:
  { statistic_rankings: object; league_statistic_rankings: object; },
) => {
  const dispatch = useAppDispatch();
  const isRanking = useAppSelector((state) => state.compareReducer.subview) === 'ranking';

  // both charts read the same rows, so switching never goes back to the server
  const handleSubview = (subview: string | null) => {
    dispatch(setDataKey({ key: 'subview', value: subview }));
  };

  return (
    <div style = {{ padding: 5 }}>
      <div style = {{ display: 'flex', justifyContent: 'center' }}>
        <Chip style = {{ margin: '5px 5px 10px 5px' }} filled = {!isRanking} value = 'stats' title = 'Stats' onClick = {() => { handleSubview(null); }} />
        <Chip style = {{ margin: '5px 5px 10px 5px' }} filled = {isRanking} value = 'ranking' title = 'Rankings' onClick = {() => { handleSubview('ranking'); }} />
      </div>
      {
        isRanking ?
          <RankingGraph statistic_rankings = {statistic_rankings} /> :
          <StatsGraph statistic_rankings = {statistic_rankings} league_statistic_rankings = {league_statistic_rankings} />
      }
    </div>
  );
};

export { Client };

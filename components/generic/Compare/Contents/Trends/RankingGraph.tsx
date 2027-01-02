'use client';

import { useMemo } from 'react';
import { LineProps, YAxisProps } from 'recharts';

import Chart from '@/components/generic/Chart';
import HelperChart from '@/components/helpers/Chart';
import HelperTeam from '@/components/helpers/Team';
import useTeamColors from '@/components/generic/Compare/useTeamColors';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/compare-slice';
import { getTrendRows } from './rows';
import Chip from '@/components/generic/Chip';
import { Typography } from '@esmalley/react-material-ui';

const systems = [
  { value: 'rank', label: 'sRating' },
  { value: 'elo_rank', label: 'sRating Elo' },
  { value: 'net_rank', label: 'NET' },
  { value: 'kenpom_rank', label: 'Kenpom' },
  { value: 'srs_rank', label: 'SRS' },
  { value: 'ap_rank', label: 'AP' },
  { value: 'coaches_rank', label: 'Coaches Poll' },
];

/** Both teams in one rating system over the season, the best rank at the top. */
const RankingGraph = ({ statistic_rankings }: { statistic_rankings: object }) => {
  const dispatch = useAppDispatch();
  const { homeColor, awayColor } = useTeamColors();
  const home_team_id = useAppSelector((state) => state.compareReducer.home_team_id);
  const away_team_id = useAppSelector((state) => state.compareReducer.away_team_id);
  const teams = useAppSelector((state) => state.compareReducer.teams);
  const trendsRank = useAppSelector((state) => state.compareReducer.trendsRank);

  const rows = useMemo(() => getTrendRows({ statistic_rankings, home_team_id }), [statistic_rankings, home_team_id]);

  // not every system covers every sport, season or team
  const available = systems.filter((system) => rows.some((row) => row[`home_${system.value}`] || row[`away_${system.value}`]));
  const selected = available.find((system) => system.value === trendsRank) || available[0];

  if (!selected) {
    return <Typography style = {{ textAlign: 'center', margin: '10px 0px' }} type = 'h5'>Nothing here yet...</Typography>;
  }

  let bounds: [number | null, number | null] = [null, null];

  for (const row of rows) {
    bounds = HelperChart.extend(bounds, row[`home_${selected.value}`] as number);
    bounds = HelperChart.extend(bounds, row[`away_${selected.value}`] as number);
  }

  const lines: LineProps[] = [
    { side: 'away', team_id: away_team_id, stroke: awayColor },
    { side: 'home', team_id: home_team_id, stroke: homeColor },
  ].map(({ side, team_id, stroke }) => ({
    type: 'monotone',
    name: new HelperTeam({ team: team_id && teams[team_id] }).getName(),
    dataKey: `${side}_${selected.value}`,
    stroke,
    strokeWidth: 2,
    dot: false,
    connectNulls: true,
  }));

  // pixels of room rather than a wider domain, which would run past rank 1 and label it
  const axis: YAxisProps = { scale: 'auto', reversed: true, allowDecimals: false, padding: { top: 14, bottom: 14 } };

  if (bounds[0] !== null && bounds[1] !== null) {
    axis.domain = [bounds[0], bounds[1]];
  }

  return (
    <>
      <div style = {{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
        {available.map((system) => (
          <Chip
            key = {system.value}
            style = {{ margin: '5px 5px 10px 5px' }}
            filled = {system.value === selected.value}
            value = {system.value}
            title = {system.label}
            onClick = {() => { dispatch(setDataKey({ key: 'trendsRank', value: system.value })); }}
          />
        ))}
      </div>
      <Chart key = {selected.value} XAxisDataKey = 'date_friendly' YAxisLabel = {`${selected.label} rank`} rows = {rows} lines = {lines} YAxisProps = {axis} />
    </>
  );
};

export default RankingGraph;

'use client';

import { useMemo } from 'react';
import { LineProps, YAxisProps } from 'recharts';

import Chart, { leagueDash } from '@/components/generic/Chart';
import HelperChart from '@/components/helpers/Chart';
import HelperTeam from '@/components/helpers/Team';
import Organization from '@/components/helpers/Organization';
import TableColumns from '@/components/helpers/TableColumns';
import ColumnPicker from '@/components/generic/ColumnPicker';
import useTeamColors from '@/components/generic/Compare/useTeamColors';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/compare-slice';
import { getTrendRows } from './rows';
import Chip from '@/components/generic/Chip';
import { Typography, useTheme } from '@esmalley/react-material-ui';

const minYaxisElo = 1100;
const maxYaxisElo = 2000;

/** Any one statistic over the season, both teams against the league average. */
const StatsGraph = (
  { statistic_rankings, league_statistic_rankings }:
  { statistic_rankings: object; league_statistic_rankings: object; },
) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { homeColor, awayColor } = useTeamColors();
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const home_team_id = useAppSelector((state) => state.compareReducer.home_team_id);
  const away_team_id = useAppSelector((state) => state.compareReducer.away_team_id);
  const teams = useAppSelector((state) => state.compareReducer.teams);
  const storeColumn = useAppSelector((state) => state.compareReducer.trendsColumn);

  const allColumns = TableColumns.getColumns({ organization_id, view: 'team', graphable: true, disabled: false });

  const standardColumns = Organization.getCFBID() === organization_id ?
    ['passing_rating_college', 'points', 'yards_per_play', 'elo'] :
    ['adjusted_efficiency_rating', 'points', 'field_goal_percentage', 'elo'];

  // the url can name a column another sport has and this one does not
  const trendsColumn = storeColumn && storeColumn in allColumns ? storeColumn : standardColumns[0];

  if (!standardColumns.includes(trendsColumn)) {
    standardColumns.push(trendsColumn);
  }

  const handleColumn = (value: string) => {
    dispatch(setDataKey({ key: 'trendsColumn', value }));
  };

  const rows = useMemo(
    () => getTrendRows({ statistic_rankings, league_statistic_rankings, home_team_id }),
    [statistic_rankings, league_statistic_rankings, home_team_id],
  );

  const statistic = allColumns[trendsColumn];

  let bounds: [number | null, number | null] = [null, null];

  // taken one line at a time, so a date with only one team's row still contributes
  for (const row of rows) {
    for (const prefix of ['home', 'away', 'league']) {
      bounds = HelperChart.extend(bounds, row[`${prefix}_${trendsColumn}`] as number);
    }
  }

  let domain = HelperChart.getDomain(bounds[0], bounds[1]);

  // hold elo on a fixed frame so the same gap reads the same size on every comparison
  if (trendsColumn === 'elo') {
    domain = HelperChart.expandDomain(domain, minYaxisElo, maxYaxisElo);
  }

  const lines: LineProps[] = [
    { prefix: 'away', name: new HelperTeam({ team: away_team_id && teams[away_team_id] }).getName(), stroke: awayColor },
    { prefix: 'home', name: new HelperTeam({ team: home_team_id && teams[home_team_id] }).getName(), stroke: homeColor },
    { prefix: 'league', name: 'League average', stroke: theme.text.secondary },
  ]
    // elo and a few others have no league figure
    .filter(({ prefix }) => prefix !== 'league' || rows.some((row) => typeof row[`league_${trendsColumn}`] === 'number'))
    .map(({ prefix, name, stroke }) => ({
      type: 'monotone',
      name,
      dataKey: `${prefix}_${trendsColumn}`,
      stroke,
      strokeWidth: 2,
      // dashed, since a team can be gray too
      strokeDasharray: prefix === 'league' ? leagueDash : undefined,
      dot: false,
      connectNulls: true,
    }));

  const axis: YAxisProps = { scale: 'auto' };

  if (domain) {
    axis.domain = domain;
  }

  return (
    <>
      <div style = {{ display: 'flex', textAlign: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        {standardColumns.map((column) => (
          <Chip
            key = {column}
            style = {{ margin: '5px 5px 10px 5px' }}
            filled = {trendsColumn === column}
            value = {column}
            onClick = {() => { handleColumn(column); }}
            title = {allColumns[column].getLabel()}
          />
        ))}
        <ColumnPicker options = {allColumns} selected = {[trendsColumn]} filled = {false} isRadio = {true} autoClose = {true} actionHandler = {handleColumn} />
      </div>
      {
        rows.length ?
          <Chart key = {trendsColumn} XAxisDataKey = 'date_friendly' YAxisLabel = {statistic.getLabel()} rows = {rows} lines = {lines} YAxisProps = {axis} /> :
          <Typography style = {{ textAlign: 'center', margin: '10px 0px' }} type = 'h5'>Nothing here yet...</Typography>
      }
    </>
  );
};

export default StatsGraph;

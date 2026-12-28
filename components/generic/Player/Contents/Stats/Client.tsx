'use client';

import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import Organization from '@/components/helpers/Organization';
import { getNavHeaderHeight } from '../../NavBar';
import { getSubNavHeaderHeight } from '../../SubNavbar';
import RankSpan from '@/components/generic/RankSpan';
import TableColumns from '@/components/helpers/TableColumns';
import { ChartPercentileRadar, RadarSpoke } from '@/components/generic/Chart';
import AdditionalOptions from '../../AdditionalOptions';
import { formatNet, getNetColor } from '@/components/generic/Team/Contents/Staff/shared';
import { useAppSelector } from '@/redux/hooks';
import { LinearProgress, Tooltip, Typography, useTheme } from '@esmalley/react-material-ui';
import { PlayerImpact } from '@srating-io/types';

/**
 * The main wrapper div for all the contents
 */
const Contents = ({ children }): React.JSX.Element => {
  return (
    <div>
      {children}
    </div>
  );
};


const ClientSkeleton = () => {
  const theme = useTheme();
  const paddingTop = getNavHeaderHeight() + getSubNavHeaderHeight();

  const heightToRemove = paddingTop + footerNavigationHeight + headerBarHeight + 84;
  return (
    <Contents>
      <div style = {{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: `calc(100vh - ${heightToRemove}px)`,
      }}>
        <LinearProgress color = {theme.secondary.main} containerStyle={{ width: '50%' }} />
      </div>
    </Contents>
  );
};

const Client = (
  { organization_id, division_id, season, player_statistic_ranking, player_impact }:
  {
    organization_id: string;
    division_id: string;
    season: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    player_statistic_ranking: any;
    player_impact: PlayerImpact.SavePlayer | null;
  },
) => {
  const theme = useTheme();

  const maxPlayers = player_statistic_ranking.max;

  const showPerGameStats = useAppSelector((state) => state.playerReducer.showPerGameStats);

  const columns = TableColumns.getColumns({ organization_id, view: 'player' });

  const getSections = () => {
    if (Organization.isCFB()) {
      return [
        {
          name: 'Efficiency',
          keys: [
            'rank',
            // 'points',
            'adjusted_passing_rating',
            'passing_rating_college',
            'passing_rating_pro',
            // 'yards_per_play',
            // 'points_per_play',
            // defensive_dvoa,
            // offensive_dvoa,
          ],
        },
        {
          name: 'Passing',
          keys: [
            `passing_attempts${showPerGameStats ? '_per_game' : ''}`,
            `passing_completions${showPerGameStats ? '_per_game' : ''}`,
            `passing_yards${showPerGameStats ? '_per_game' : ''}`,
            'passing_completion_percentage',
            'passing_yards_per_attemp',
            'passing_yards_per_completion',
            `passing_touchdowns${showPerGameStats ? '_per_game' : ''}`,
            `passing_interceptions${showPerGameStats ? '_per_game' : ''}`,
            'passing_long',
          ],
        },
        {
          name: 'Rushing',
          keys: [
            `rushing_attempts${showPerGameStats ? '_per_game' : ''}`,
            `rushing_yards${showPerGameStats ? '_per_game' : ''}`,
            'rushing_yards_per_attempt',
            `rushing_touchdowns${showPerGameStats ? '_per_game' : ''}`,
            'rushing_long',
          ],
        },
        {
          name: 'Receiving',
          keys: [
            `receptions${showPerGameStats ? '_per_game' : ''}`,
            `receiving_yards${showPerGameStats ? '_per_game' : ''}`,
            'receiving_yards_per_reception',
            `receiving_touchdowns${showPerGameStats ? '_per_game' : ''}`,
            'receiving_long',
          ],
        },
      ];
    }

    // defaulting to CBB
    return [
      {
        name: 'Overview',
        keys: [
          'rank',
          'elo',
          'games',
          'minutes_per_game',
          'points_per_game',
          'efficiency_rating',
          'player_efficiency_rating',
          'impact',
          'offensive_rating',
          'defensive_rating',
          'effective_field_goal_percentage',
          'true_shooting_percentage',
          'usage_percentage',
        ],
      },
      {
        name: 'Offense',
        keys: [
          `field_goal${showPerGameStats ? '_per_game' : ''}`,
          `field_goal_attempts${showPerGameStats ? '_per_game' : ''}`,
          'field_goal_percentage',
          `two_point_field_goal${showPerGameStats ? '_per_game' : ''}`,
          `two_point_field_goal_attempts${showPerGameStats ? '_per_game' : ''}`,
          'two_point_field_goal_percentage',
          `three_point_field_goal${showPerGameStats ? '_per_game' : ''}`,
          `three_point_field_goal_attempts${showPerGameStats ? '_per_game' : ''}`,
          'three_point_field_goal_percentage',
          `free_throws${showPerGameStats ? '_per_game' : ''}`,
          `free_throw_attempts${showPerGameStats ? '_per_game' : ''}`,
          'free_throw_percentage',
        ],
      },
      {
        name: 'Special',
        keys: [
          `offensive_rebounds${showPerGameStats ? '_per_game' : ''}`,
          `defensive_rebounds${showPerGameStats ? '_per_game' : ''}`,
          `assists${showPerGameStats ? '_per_game' : ''}`,
          `steals${showPerGameStats ? '_per_game' : ''}`,
          `blocks${showPerGameStats ? '_per_game' : ''}`,
          `turnovers${showPerGameStats ? '_per_game' : ''}`,
          `fouls${showPerGameStats ? '_per_game' : ''}`,
        ],
      },
      {
        name: 'Percentage',
        keys: [
          'offensive_rebound_percentage',
          'defensive_rebound_percentage',
          'total_rebound_percentage',
          'assist_percentage',
          'steal_percentage',
          'block_percentage',
          'turnover_percentage',
          'usage_percentage',
        ],
      },
    ];
  };

  const sections = getSections();

  /**
   * The handful of measures that describe what kind of player this is rather than how much of the
   * box score they filled: scoring, creating, finishing, and the two ends of defence.
   *
   * Every key here has to be one where the ranking runs best-first, because that is the only thing
   * the percentile below knows how to read. That is not true of every column the app carries:
   * `turnover_percentage` is ranked `sort: 'higher'`, so rank 1 is the most turnover-prone player
   * in the league, and plotting it put the loosest handler on the outer ring. It is left out for
   * that reason - check a column's `sort` against which end is actually good before adding it.
   */
  const getRadarKeys = () => {
    if (Organization.isCFB()) {
      return [
        'adjusted_passing_rating',
        'passing_completion_percentage',
        'passing_yards_per_attempt',
        'rushing_yards_per_attempt',
        'receiving_yards_per_reception',
        'passing_touchdowns_per_game',
      ];
    }

    return [
      'points_per_game',
      'true_shooting_percentage',
      'assist_percentage',
      'total_rebound_percentage',
      'steal_percentage',
      'block_percentage',
    ];
  };

  const getRadarSpokes = (): RadarSpoke[] => {
    const spokes: RadarSpoke[] = [];

    for (const key of getRadarKeys()) {
      const column = columns[key];
      const rank = player_statistic_ranking[`${key}_rank`];

      if (!column || !rank || !(key in player_statistic_ranking) || !maxPlayers || maxPlayers < 2) {
        continue;
      }

      // rank 1 is the best on every measure listed above, including the ones where the good
      // direction is down, so the percentile needs no per-stat knowledge of which way is better
      const percentile = (1 - ((Math.min(rank, maxPlayers) - 1) / (maxPlayers - 1))) * 100;

      spokes.push({
        key,
        label: column.getAltLabel ? column.getAltLabel() : column.getLabel(),
        percentile,
        rank,
        detail: `${player_statistic_ranking[key]}`,
      });
    }

    return spokes;
  };

  /** Left out without a score, where a 0 would read as an average player. No rank: it compares teammates. */
  const getImpactBlock = () => {
    if (!player_impact || !player_impact.player_id) {
      return null;
    }
    // decimals arrive as strings
    const impact = +player_impact.impact;
    const tooltip = 'Points per 100 possessions better than an average player on this team, adjusted for who else is on the floor and for few minutes. '
      + `From ${player_impact.possessions} possessions in ${player_impact.games} games.`;
    return (
      <div key = 'impact-div' style = {{
        textAlign: 'center', flex: '1', minWidth: 100, maxWidth: 100, margin: 10,
      }}>
        <Tooltip position = 'top' text = {tooltip}><Typography type = 'body1' style = {{ color: theme.text.secondary }}>Impact</Typography></Tooltip>
        <div><Typography style = {{ display: 'inline-block', color: getNetColor(impact) }} type = 'caption'>{formatNet(impact)}</Typography></div>
      </div>
    );
  };

  const getStatBlock = (key: string) => {
    if (key === 'impact') {
      return getImpactBlock();
    }
    if (!key || !(key in columns)) {
      return <></>;
    }
    const column = columns[key];
    const statistic = key in player_statistic_ranking ? player_statistic_ranking[key] : null;
    const rank = key in player_statistic_ranking ? player_statistic_ranking[`${key}_rank`] : null;
    const label = column.getAltLabel ? column.getAltLabel() : column.getLabel();
    return (
      <div key = {`${column.id}-div`} style = {{
        textAlign: 'center', flex: '1', minWidth: 100, maxWidth: 100, margin: 10,
      }}>
        <Tooltip key={column.id} position = 'top' text={column.getTooltip()}><Typography type='body1' style = {{ color: theme.text.secondary }}>{label}</Typography></Tooltip>
        {/* <hr style = {{'padding': 0, 'margin': 'auto', 'width': 50}} /> */}
        <div><Typography style = {{ display: 'inline-block' }} type='caption'>{statistic || 0}</Typography>{rank ? <RankSpan rank = {rank} useOrdinal = {true} max = {maxPlayers} /> : ''}</div>
      </div>
    );
  };

  // three spokes is the least that encloses an area, so below that the radar draws nothing - and
  // the rule under it is held back too, rather than left behind as a bare line
  const radarSpokes = getRadarSpokes();

  return (
    <Contents>
      <AdditionalOptions />
      {
        radarSpokes.length >= 3 ?
          <>
            <ChartPercentileRadar
              spokes = {radarSpokes}
              max = {maxPlayers}
              caption = {`percentile among ${maxPlayers} ranked players · the numbers beside the shape are the ones to use`}
            />
            <hr />
          </> :
          ''
      }
      <div style = {{ padding: '0px 5px' }}>
        {sections.map(({ name, keys }, sectionIndex) => {
          return (
            <div key = {`section-${name}-fragment`}>
              <Typography type='subtitle1'>{name}</Typography>
              <div style = {{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
                {keys.map((key) => {
                  return getStatBlock(key);
                })}
              </div>
              {sectionIndex < sections.length - 1 ? <hr /> : ''}
            </div>
          );
        })}
      </div>
    </Contents>
  );
};

export { Client, ClientSkeleton };

import Organization from './Organization';
import type { RadarSpoke } from '@/components/generic/Chart';
import type { TableColumnsType } from '@esmalley/react-material-ui';

/** Builds a player's skill radar from a player_statistic_ranking row. */
class Radar {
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
  public static getKeys(organization_id: string): string[] {
    if (organization_id === Organization.getCFBID()) {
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
  }

  public static getSpokes(
    { organization_id, columns, stats, keys = Radar.getKeys(organization_id) }:
    { organization_id: string; columns: TableColumnsType; stats: { max?: number | null }; keys?: string[]; },
  ): RadarSpoke[] {
    const spokes: RadarSpoke[] = [];
    const { max } = stats;

    for (const key of keys) {
      const column = columns[key];
      const rank = stats[`${key}_rank`];

      if (!column || !rank || !(key in stats) || !max || max < 2) {
        continue;
      }

      // rank 1 is the best on every measure listed above, including the ones where the good
      // direction is down, so the percentile needs no per-stat knowledge of which way is better
      const percentile = (1 - ((Math.min(rank, max) - 1) / (max - 1))) * 100;

      spokes.push({
        key,
        label: column.getAltLabel ? column.getAltLabel() : column.getLabel(),
        percentile,
        rank,
        detail: `${stats[key]}`,
      });
    }

    return spokes;
  }
}

export default Radar;

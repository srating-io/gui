import { Dates } from '@esmalley/ts-utils';
import { Fantasy } from '@srating-io/types';
import FantasyMode, { FantasyModeCode, FantasyModeDescriptor } from './FantasyMode';
import Payment from './Payment';


export type FantasyHomeData = {
  fantasy_groups: Fantasy.FantasyGroups;
  fantasy_group_users?: Fantasy.FantasyGroupUsers;
  fantasy_entrys?: Fantasy.FantasyEntrys;
};

export type LeagueSort = 'start' | 'entries' | 'pool';

export type LeagueFilters = {
  mode: FantasyModeCode | 'all';
  fee: 'all' | 'free' | 'paid';
  openOnly: boolean;
  sort: LeagueSort;
};

export type LeagueRow = {
  fantasy_group: Fantasy.FantasyGroup;
  mode: FantasyModeDescriptor;
  entryCount: number;
  /** Null when the league has no participant limit. */
  spotsLeft: number | null;
  /** Dollars after fees, 0 for a free league. */
  pool: number;
  isOpen: boolean;
  isMember: boolean;
  /** Open, not full and not already in it. */
  isJoinable: boolean;
  /** Plain text for the row's secondary line. */
  summary: string;
};


/**
 * Turns loadHome's payload into what the fantasy home page lists. Store free, so the page can
 * build it in render without upsetting hook order.
 */
class FantasyHome {
  constructor(
    {
      data,
      organization_id,
    }:
    {
      data: FantasyHomeData | null;
      organization_id: string | null | undefined;
    },
  ) {
    // loadHome reads the user's own leagues by id and season only, so other sports' come back too
    this.fantasy_groups = {};
    for (const [fantasy_group_id, row] of Object.entries(data?.fantasy_groups || {})) {
      if (row.organization_id === organization_id) {
        this.fantasy_groups[fantasy_group_id] = row;
      }
    }

    this.modes = FantasyMode.getModesForOrganization(organization_id);

    this.memberGroupIds = new Set();
    for (const row of Object.values(data?.fantasy_group_users || {})) {
      this.memberGroupIds.add(row.fantasy_group_id);
    }

    this.entrysByGroup = {};
    for (const row of Object.values(data?.fantasy_entrys || {})) {
      if (!(row.fantasy_group_id in this.entrysByGroup)) {
        this.entrysByGroup[row.fantasy_group_id] = [];
      }
      this.entrysByGroup[row.fantasy_group_id].push(row);
    }
  }

  private fantasy_groups: Fantasy.FantasyGroups;
  private modes: FantasyModeDescriptor[];
  private memberGroupIds: Set<string>;
  private entrysByGroup: { [fantasy_group_id: string]: Fantasy.FantasyEntry[] };

  /** The modes this sport hosts, which is what the guide and the filter offer. */
  public getModes(): FantasyModeDescriptor[] {
    return this.modes;
  }

  public getMyGroups(): Fantasy.FantasyGroups {
    const mine: Fantasy.FantasyGroups = {};

    for (const fantasy_group_id of this.memberGroupIds) {
      if (fantasy_group_id in this.fantasy_groups) {
        mine[fantasy_group_id] = this.fantasy_groups[fantasy_group_id];
      }
    }

    return mine;
  }

  public hasAnyLeague(): boolean {
    return Object.keys(this.getMyGroups()).length > 0;
  }

  public getEntryCount(fantasy_group_id: string): number {
    return (this.entrysByGroup[fantasy_group_id] || []).length;
  }

  /** The site's own free pools, joinable ones first. */
  public getOfficialRows(): LeagueRow[] {
    return this.sortRows(this.getPublicRows().filter((row) => !!row.fantasy_group.official_code));
  }

  /** User run public leagues. Official pools are left out because they are featured above it. */
  public getListRows(filters: LeagueFilters): LeagueRow[] {
    const rows = this.getPublicRows().filter((row) => {
      const { fantasy_group } = row;

      if (fantasy_group.official_code) {
        return false;
      }

      if (filters.mode !== 'all' && row.mode.code !== filters.mode) {
        return false;
      }

      if (filters.fee === 'free' && fantasy_group.entry_fee) {
        return false;
      }

      if (filters.fee === 'paid' && !fantasy_group.entry_fee) {
        return false;
      }

      if (filters.openOnly && !row.isJoinable) {
        return false;
      }

      return true;
    });

    return this.sortRows(rows, filters.sort);
  }

  private getPublicRows(): LeagueRow[] {
    const rows: LeagueRow[] = [];

    for (const fantasy_group of Object.values(this.fantasy_groups)) {
      // the user's own private leagues come back in the same map, and belong only in My leagues
      if (+fantasy_group.private === 1) {
        continue;
      }

      const mode = this.modes.find((row) => row.terminology_id === fantasy_group.fantasy_group_type_terminology_id);

      if (!mode) {
        continue;
      }

      rows.push(this.getRow(fantasy_group, mode));
    }

    return rows;
  }

  private getRow(fantasy_group: Fantasy.FantasyGroup, mode: FantasyModeDescriptor): LeagueRow {
    const entrys = this.entrysByGroup[fantasy_group.fantasy_group_id] || [];
    const entryCount = entrys.length;
    const spotsLeft = +fantasy_group.cap === 1 && fantasy_group.entries ? Math.max(fantasy_group.entries - entryCount, 0) : null;
    const isOpen = +fantasy_group.locked !== 1 && +fantasy_group.finished !== 1;
    const isMember = this.memberGroupIds.has(fantasy_group.fantasy_group_id);

    let pool = 0;

    if (fantasy_group.entry_fee) {
      // only a paid entry is in the pool, and the flat processing fee comes off each one
      const paid = entrys.filter((row) => +row.paid === 1).length;
      pool = Payment.get_pool_after_fees(fantasy_group.entry_fee, paid);
    }

    const parts: string[] = [];

    if (fantasy_group.entry_fee) {
      parts.push(`$${fantasy_group.entry_fee} entry fee`);
    } else {
      parts.push('Free');
    }

    parts.push(`${entryCount} ${entryCount === 1 ? mode.entryNoun : mode.entryNounPlural}`);

    if (spotsLeft !== null) {
      parts.push(spotsLeft ? `${spotsLeft} ${spotsLeft === 1 ? 'spot' : 'spots'} left` : 'Full');
    }

    if (fantasy_group.entry_fee) {
      parts.push(`$${pool} pool`);
    }

    const when = this.getWhen(fantasy_group, mode);

    if (when) {
      parts.push(when);
    }

    return {
      fantasy_group,
      mode,
      entryCount,
      spotsLeft,
      pool,
      isOpen,
      isMember,
      isJoinable: isOpen && spotsLeft !== 0 && !isMember,
      summary: parts.join(' · '),
    };
  }

  /** A draft has its own start time; the other modes begin with their first game. */
  private getStartValue(fantasy_group: Fantasy.FantasyGroup, mode: FantasyModeDescriptor): string | null {
    return mode.code === 'draft' ? fantasy_group.draft_start_datetime : fantasy_group.start_date;
  }

  /**
   * start_date and end_date are calendar days stored as midnight, so they are read locally and shown
   * without a time. As UTC a December pool read "Nov 30th @ 7:00 pm". Only a draft start is an instant.
   */
  public static formatDay(value: string): string {
    return Dates.format(Dates.parse(value), 'M jS');
  }

  private getWhen(fantasy_group: Fantasy.FantasyGroup, mode: FantasyModeDescriptor): string | null {
    if (+fantasy_group.started === 1 && fantasy_group.end_date) {
      return `Ends ${FantasyHome.formatDay(fantasy_group.end_date)}`;
    }

    if (mode.code === 'draft') {
      return fantasy_group.draft_start_datetime ? `Draft ${Dates.format(Dates.parse(fantasy_group.draft_start_datetime, true), 'M jS @ g:i a')}` : null;
    }

    return fantasy_group.start_date ? `Starts ${FantasyHome.formatDay(fantasy_group.start_date)}` : null;
  }

  /**
   * The default puts joinable leagues first, then soonest start, with an unset start last. A chosen
   * sort ignores joinability, which the open to join switch covers, so the top row really is the biggest.
   */
  private sortRows(rows: LeagueRow[], sort: LeagueSort = 'start'): LeagueRow[] {
    return [...rows].sort((a, b) => {
      if (sort === 'entries' && a.entryCount !== b.entryCount) {
        return b.entryCount - a.entryCount;
      }

      if (sort === 'pool' && a.pool !== b.pool) {
        return b.pool - a.pool;
      }

      if (sort === 'start' && a.isJoinable !== b.isJoinable) {
        return a.isJoinable ? -1 : 1;
      }

      const a_start = this.getStartValue(a.fantasy_group, a.mode);
      const b_start = this.getStartValue(b.fantasy_group, b.mode);

      if (a_start === b_start) {
        return 0;
      }

      if (!a_start) {
        return 1;
      }

      if (!b_start) {
        return -1;
      }

      return a_start < b_start ? -1 : 1;
    });
  }
}

export default FantasyHome;

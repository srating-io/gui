import { TERMINOLOGY_ID } from '@srating-io/common';
import { Fantasy, General } from '@srating-io/types';
import { Dates } from '@esmalley/ts-utils';
import { isReleased, toMs } from '@/components/helpers/FantasyScoring';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The swap rules a page needs in order to explain itself. The api enforces them, in sports-api's
 * api/fantasy_entry_player.ts, so a change there belongs here too.
 */

/** The swap inputs as they are typed: text, so an empty one can mean no limit. */
export type SwapForm = {
  swaps: number;
  swaps_per_entry: string;
  swaps_per_week: string;
  swap_hold_days: string;
  swap_deadline: string | null;
};

export const EMPTY_SWAP_FORM: SwapForm = Object.freeze({
  swaps: 0,
  swaps_per_entry: '',
  swaps_per_week: '',
  swap_hold_days: '',
  swap_deadline: null,
});

export const getSwapForm = (fantasy_group: Fantasy.FantasyGroup): SwapForm => {
  return {
    swaps: +fantasy_group.swaps || 0,
    swaps_per_entry: `${fantasy_group.swaps_per_entry ?? ''}`,
    swaps_per_week: `${fantasy_group.swaps_per_week ?? ''}`,
    swap_hold_days: `${+fantasy_group.swap_hold_days || ''}`,
    swap_deadline: fantasy_group.swap_deadline || null,
  };
};

export const getSwapArguments = (form: SwapForm) => {
  return {
    swaps: form.swaps,
    swaps_per_entry: form.swaps_per_entry === '' ? null : +form.swaps_per_entry,
    swaps_per_week: form.swaps_per_week === '' ? null : +form.swaps_per_week,
    swap_hold_days: +form.swap_hold_days || 0,
    swap_deadline: form.swap_deadline || null,
  };
};


export const hasSwaps = (fantasy_group: Fantasy.FantasyGroup): boolean => {
  return (
    fantasy_group.fantasy_group_type_terminology_id === TERMINOLOGY_ID.FANTASY_GROUP_TYPE.DRAFT &&
    +fantasy_group.swaps === 1
  );
};

/** When swapping ends: the owner's deadline, or the end of the league. */
export const getSwapCloseMs = (fantasy_group: Fantasy.FantasyGroup): number | null => {
  const times = [toMs(fantasy_group.swap_deadline), toMs(fantasy_group.end_date)].filter((ms) => ms !== null);

  return times.length ? Math.min(...times) : null;
};

/** Why nobody in the league can swap right now, or null while they can. */
export const getSwapClosedReason = (fantasy_group: Fantasy.FantasyGroup, now: Date = new Date()): string | null => {
  if (!hasSwaps(fantasy_group)) {
    return 'This league does not allow swaps.';
  }

  const closes = getSwapCloseMs(fantasy_group);

  if (+fantasy_group.finished === 1 || (closes !== null && now.getTime() >= closes)) {
    return 'Swaps are closed for this league.';
  }

  if (+fantasy_group.drafted !== 1) {
    return 'Swaps open once the draft is over.';
  }

  return null;
};


/** Y-m-d of the monday that starts this instant's week, on the eastern calendar. */
const getEasternWeek = (ms: number): string => {
  const { year, month, day } = Dates.getPartsInZone(new Date(ms), 'America/New_York');
  const date = new Date(Date.UTC(year, month - 1, day));

  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));

  return date.toISOString().slice(0, 10);
};

/** The swaps an entry has left. null is no limit. */
export const getSwapsLeft = (
  {
    fantasy_group,
    fantasy_entry_players,
    fantasy_entry_id,
    now = new Date(),
  }:
  {
    fantasy_group: Fantasy.FantasyGroup;
    fantasy_entry_players: Fantasy.FantasyEntryPlayers;
    fantasy_entry_id: string;
    now?: Date;
  },
): { season: number | null; week: number | null } => {
  // every row that replaced another one was a swap, released since or not
  const swapped = Object.values(fantasy_entry_players).filter((row) => (
    row.fantasy_entry_id === fantasy_entry_id && row.replaced_fantasy_entry_player_id
  ));

  const week = getEasternWeek(now.getTime());
  const this_week = swapped.filter((row) => {
    const acquired = toMs(row.acquired_datetime);

    return acquired !== null && getEasternWeek(acquired) === week;
  });

  const getLeft = (limit: number | null | undefined, used: number): number | null => {
    return limit === null || limit === undefined ? null : Math.max(0, +limit - used);
  };

  return {
    season: getLeft(fantasy_group.swaps_per_entry, swapped.length),
    week: getLeft(fantasy_group.swaps_per_week, this_week.length),
  };
};

/** When a swapped in player can be dropped again, or null if that is already the case. */
export const getHeldUntilMs = (
  fantasy_entry_player: Fantasy.FantasyEntryPlayer,
  fantasy_group: Fantasy.FantasyGroup,
  now: Date = new Date(),
): number | null => {
  const acquired = toMs(fantasy_entry_player.acquired_datetime);

  if (acquired === null) {
    return null;
  }

  const until = acquired + (+fantasy_group.swap_hold_days || 0) * DAY_MS;

  return until > now.getTime() ? until : null;
};

/**
 * The players an entry can not add, by player rather than season row: a player who changed teams
 * mid season has two rows, and holding either one is holding him.
 */
export const getTakenPlayerIds = (
  {
    fantasy_group,
    fantasy_entry_players,
    player_team_seasons,
    fantasy_entry_id,
  }:
  {
    fantasy_group: Fantasy.FantasyGroup;
    fantasy_entry_players: Fantasy.FantasyEntryPlayers;
    player_team_seasons: General.PlayerTeamSeasons;
    fantasy_entry_id: string;
  },
): Set<string> => {
  const isFreeForAll = fantasy_group.draft_type_terminology_id === TERMINOLOGY_ID.DRAFT_TYPE.FREE_FOR_ALL;
  const player_ids = new Set<string>();

  for (const row of Object.values(fantasy_entry_players)) {
    const player_team_season = player_team_seasons[row.player_team_season_id];

    if (
      player_team_season &&
      !isReleased(row) &&
      (!isFreeForAll || row.fantasy_entry_id === fantasy_entry_id)
    ) {
      player_ids.add(player_team_season.player_id);
    }
  }

  return player_ids;
};


const plural = (count: number, word: string): string => `${count} ${word}${count === 1 ? '' : 's'}`;

/** The league's limits in a few words, for a settings card. */
export const getSwapLimitText = (fantasy_group: Fantasy.FantasyGroup): string => {
  if (!hasSwaps(fantasy_group)) {
    return 'Off';
  }

  const parts: string[] = [];

  if (fantasy_group.swaps_per_week) {
    parts.push(`${fantasy_group.swaps_per_week} a week`);
  }

  if (fantasy_group.swaps_per_entry) {
    parts.push(`${fantasy_group.swaps_per_entry} a season`);
  }

  return parts.join(', ') || 'Unlimited';
};

/** The rest of the rules in a sentence or two, for under the limits. */
export const getSwapRulesText = (fantasy_group: Fantasy.FantasyGroup): string => {
  if (!hasSwaps(fantasy_group)) {
    return 'Rosters stay as they were drafted.';
  }

  const parts: string[] = [];
  const hold = +fantasy_group.swap_hold_days || 0;
  const deadline = toMs(fantasy_group.swap_deadline);

  if (fantasy_group.swaps_per_week) {
    parts.push('The weekly limit resets on Monday, Eastern time.');
  }

  if (hold) {
    parts.push(`A player you swap in has to stay for ${plural(hold, 'day')}.`);
  }

  parts.push(deadline === null ? 'Swaps close when the league ends.' : `Swaps close ${Dates.format(new Date(deadline), 'M jS @ g:i a')}.`);

  return parts.join(' ');
};

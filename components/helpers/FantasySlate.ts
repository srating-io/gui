import { Fantasy } from '@srating-io/types';
import { Dates } from '@esmalley/ts-utils';
import { TERMINOLOGY_ID } from '@srating-io/common';


const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const pad = (value: number): string => (value < 10 ? `0${value}` : `${value}`);


/**
 * A utc datetime's eastern calendar date, which is the day a slate actually belongs to.
 *
 * The api builds every window on eastern dates, so a 10pm et tip is already tomorrow in utc --
 * reading the date off the front of the string puts that game on the wrong round.
 */
export const getEasternDate = (value: string | null | undefined): string | null => {
  if (!value) {
    return null;
  }

  if (DATE_ONLY.test(value)) {
    return value;
  }

  const parts = Dates.getPartsInZone(Dates.parse(value, true), 'America/New_York');

  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
};


/**
 * What the gui calls a slate.
 *
 * A daily league stores the date it covers as the name, so format it rather than printing
 * `2026-11-11` at someone. Noon local formatted local, which lands on the same calendar day at
 * every offset, unlike reading a bare `Y-m-d` as midnight.
 */
export const getSlateLabel = (fantasy_slate: Fantasy.FantasySlate | null | undefined): string => {
  if (!fantasy_slate) {
    return '';
  }

  const { name } = fantasy_slate;

  if (name && DATE_ONLY.test(name)) {
    return Dates.format(`${name} 12:00:00`, 'D, M j');
  }

  return name || `Round ${fantasy_slate.ordinal}`;
};


/**
 * The eastern dates a slate covers, inclusive. One day for a daily league, seven for a weekly one.
 *
 * Taken from the datetimes rather than `name`, which is only ever a label.
 */
export const getSlateEasternRange = (
  fantasy_slate: Fantasy.FantasySlate | null | undefined,
): { first: string; last: string } | null => {
  if (!fantasy_slate) {
    return null;
  }

  const first = getEasternDate(fantasy_slate.start_datetime);
  const last = getEasternDate(fantasy_slate.end_datetime) || first;

  if (!first || !last) {
    return null;
  }

  return { first, last };
};


/**
 * The slate covering a date, or null for a day whose round does not exist yet.
 *
 * Only two slates are ever open at once -- the api generates the rest lazily -- so most of a
 * league's days have no slate behind them.
 */
export const findSlateByDate = (
  fantasy_slates: Fantasy.FantasySlates | null | undefined,
  date: string | null | undefined,
): Fantasy.FantasySlate | null => {
  if (!date) {
    return null;
  }

  const found = Object.values(fantasy_slates || {}).find((row) => {
    const range = getSlateEasternRange(row);

    return !!range && date >= range.first && date <= range.last;
  });

  return found || null;
};


/**
 * Every day the league will run: a day the sport plays on, inside the league's own window.
 *
 * `seasonDates` is every date the sport has a game on, so the filter is what narrows it to the pool.
 */
export const getEligibleDates = (
  fantasy_group: Fantasy.FantasyGroup | null | undefined,
  seasonDates: string[] | null | undefined,
): string[] => {
  if (!fantasy_group) {
    return [];
  }

  const opens = getEasternDate(fantasy_group.start_date);
  const closes = getEasternDate(fantasy_group.end_date);

  if (!opens || !closes) {
    return [];
  }

  return (seasonDates || []).filter((row) => row >= opens && row <= closes);
};


/**
 * Whether the survivor view shows a date bar, which is what the nav bar below it offsets by.
 *
 * The surface positions the bars while the view renders them, and the two answering this
 * differently is what leaves a gap or an overlap, so neither gets to decide it alone.
 */
export const hasSurvivorDateBar = (
  fantasy_group: Fantasy.FantasyGroup | null | undefined,
  seasonDates: string[] | null | undefined,
): boolean => {
  if (!fantasy_group) {
    return false;
  }

  // weekly windows are not days, so only a daily league gets the date bar
  if (fantasy_group.fantasy_slate_type_terminology_id !== TERMINOLOGY_ID.FANTASY_SLATE_TYPE.DAILY) {
    return false;
  }

  return getEligibleDates(fantasy_group, seasonDates).length > 0;
};


export type EdgeTier = {
  label: 'Heavy' | 'Solid' | 'Lean' | 'Toss-up' | 'Dog';
  /** 0 to 4, how many bars to fill */
  strength: number;
};

/**
 * The free read on a survivor pick: a word from the elo gap, never a percentage, so it ranks the
 * slate without standing in for the paid win probability.
 *
 * Thresholds are a first guess on the cbb elo scale (200 is roughly a 3 in 4 favorite); tune them
 * per sport once a season of picks can check them.
 */
export const getEdgeTier = (eloGap: number | null): EdgeTier | null => {
  if (eloGap === null) {
    return null;
  }

  if (eloGap >= 200) {
    return { label: 'Heavy', strength: 4 };
  }

  if (eloGap >= 100) {
    return { label: 'Solid', strength: 3 };
  }

  if (eloGap >= 40) {
    return { label: 'Lean', strength: 2 };
  }

  if (eloGap > -40) {
    return { label: 'Toss-up', strength: 1 };
  }

  return { label: 'Dog', strength: 0 };
};

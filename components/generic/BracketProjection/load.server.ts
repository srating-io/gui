import { useServerAPI } from '@/components/serverAPI';
import { getProjection } from '@/lib/bracket/field';
import { getBracketSeason } from '@/lib/bracket/seasons';
import type { BracketCandidate, BracketGame, Projection } from '@/lib/bracket/types';
import { Dates } from '@esmalley/ts-utils';
import { General } from '@srating-io/types';

/**
 * Computes the projected field from the ranking and the season's results.
 *
 * **Server only**, like cacheGrant.server.ts: not marked `'use server'`, which would make it an
 * endpoint. The season's games are several megabytes, so only the finished field is handed on.
 */

export type BracketProjectionData = {
  season: number;
  /** the eastern day it stands for */
  date: string;
  projection: Projection;
  teams: General.Teams;
  conference_id_x_code: { [conference_id: string]: string };
};

type Target = { organization_id: string; division_id: string; season: number };

const MINUTE = 60 * 1000;

/** Older than this it is refreshed, with the visitor who noticed still shown the old one. */
const FRESH = 15 * MINUTE;

/** Older than this the visitor waits for the refresh, and sees the old one only if it fails. */
const USABLE = 60 * MINUTE;

/** How long a failed refresh waits before the next try. */
const RETRY = MINUTE;

type Entry = {
  data: BracketProjectionData | null;
  loaded: number;
  tried: number;
  /** a load under way, shared by everyone who arrives during it */
  promise: Promise<BracketProjectionData | null> | null;
};

const key_x_entry: { [key: string]: Entry } = {};

const getRows = <T>(data): T[] => (data && typeof data === 'object' && !data.error ? Object.values(data) : []);

const compute = async ({ organization_id, division_id, season }: Target, date: string): Promise<BracketProjectionData | null> => {
  const bracketSeason = getBracketSeason(season);

  if (!bracketSeason) {
    return null;
  }

  const base = { organization_id, division_id, season };

  const [ranking, season_games] = await Promise.all([
    useServerAPI({ class: 'ranking', function: 'load', arguments: { ...base, fxn: 'getTeamRanking' } }),
    useServerAPI({ class: 'game', function: 'read', arguments: base }),
  ]);

  const candidates: BracketCandidate[] = getRows<Record<string, string>>(ranking)
    // no wab until the first nightly ranking that stores it, and seeds without it would be wrong
    .filter((row) => +row.rank > 0 && row.conference_id && row.wab_rank)
    .map((row) => ({
      team_id: row.team_id,
      conference_id: row.conference_id,
      rank: +row.rank,
      wab: +row.wab,
      wab_rank: +row.wab_rank,
    }));

  const games = getRows<BracketGame>(season_games);

  const field_size = bracketSeason.at_large + new Set(candidates.map((row) => row.conference_id)).size;

  // half a load would still produce a bracket, just a wrong one
  if (!games.length || candidates.length < field_size) {
    return null;
  }

  const projection = getProjection({ candidates, games, season: bracketSeason, date });

  const shown = [...projection.field, ...projection.out];

  const [team_rows, conference_rows] = await Promise.all([
    useServerAPI({ class: 'team', function: 'read', arguments: { team_id: shown.map((row) => row.team_id) } }),
    useServerAPI({ class: 'conference', function: 'read', arguments: { conference_id: [...new Set(shown.map((row) => row.conference_id))] } }),
  ]);

  const teams: General.Teams = {};
  for (const { team_id, name, name_short, code, char6, slug } of getRows<General.Team>(team_rows)) {
    teams[team_id] = { team_id, name, name_short, code, char6, slug } as General.Team;
  }

  if (Object.keys(teams).length < shown.length) {
    return null;
  }

  const conference_id_x_code: { [conference_id: string]: string } = {};
  for (const { conference_id, code, name } of getRows<General.Conference>(conference_rows)) {
    conference_id_x_code[conference_id] = code || name;
  }

  // a champion is only picked up between its tournament's dates, so blank ones cost a real team its bid
  const undated = Object.keys(conference_id_x_code).filter((id) => {
    const tournament = bracketSeason.tournaments[id];
    return !tournament || (!tournament.no_tournament && !(tournament.start && tournament.final));
  });

  if (undated.length && date >= `${season}-03-01`) {
    console.error(`bracket projection: no tournament dates in lib/bracket/seasons.ts for ${undated.map((id) => conference_id_x_code[id]).join(', ')}`);
  }

  return { season, date, projection, teams, conference_id_x_code };
};

const refresh = (key: string, target: Target): Promise<BracketProjectionData | null> => {
  const promise = compute(target, Dates.getTodayEST())
    .catch((error) => {
      console.error('bracket projection failed', error);
      return null;
    })
    .then((data) => {
      const { data: previous, loaded } = key_x_entry[key];

      // a failed load keeps the last good one, which still says which day it stands for
      key_x_entry[key] = { data: data || previous, loaded: data ? Date.now() : loaded, tried: Date.now(), promise: null };

      return key_x_entry[key].data;
    });

  key_x_entry[key] = { ...(key_x_entry[key] || { data: null, loaded: 0, tried: 0 }), promise };

  return promise;
};

/** Null when there is nothing trustworthy to show. */
export const loadBracketProjection = async (target: Target): Promise<BracketProjectionData | null> => {
  const key = `${target.organization_id}_${target.division_id}_${target.season}`;
  const entry = key_x_entry[key];

  if (!entry?.data) {
    return entry?.promise || refresh(key, target);
  }

  const age = Date.now() - entry.loaded;
  const isDue = age > FRESH && Date.now() - entry.tried > RETRY;
  const promise = entry.promise || (isDue ? refresh(key, target) : null);

  return age > USABLE && promise ? promise : entry.data;
};

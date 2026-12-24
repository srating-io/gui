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

const TTL = 15 * 60 * 1000;

/** Holds the promise and not the result, so visitors who arrive during a load share it. */
const key_x_entry: { [key: string]: { expires: number; promise: Promise<BracketProjectionData | null> } } = {};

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
    .filter((row) => +row.rank > 0 && row.conference_id)
    .map((row) => ({
      team_id: row.team_id,
      conference_id: row.conference_id,
      rank: +row.rank,
      efficiency: +row.adjusted_efficiency_rating || 0,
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

  return { season, date, projection, teams, conference_id_x_code };
};

/** Null when there is nothing trustworthy to show. */
export const loadBracketProjection = (target: Target): Promise<BracketProjectionData | null> => {
  const date = Dates.getTodayEST();
  const key = `${target.organization_id}_${target.division_id}_${target.season}`;
  const entry = key_x_entry[key];

  if (entry && entry.expires > Date.now()) {
    return entry.promise;
  }

  const promise = compute(target, date).catch((error) => {
    console.error('bracket projection failed', error);
    return null;
  });

  key_x_entry[key] = { expires: Date.now() + TTL, promise };

  // a failure is not worth 15 minutes of an empty page
  promise.then((data) => {
    if (!data && key_x_entry[key]?.promise === promise) {
      delete key_x_entry[key];
    }
  });

  return promise;
};

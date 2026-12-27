'use client';

import { createContext, useContext, useMemo } from 'react';
import { getWinner } from '@/lib/bracket/resume';
import { Fantasy, General } from '@srating-io/types';

/** What a bracket needs to draw itself, so a fantasy entry and a projection can share one layout. */
export type BracketData = {
  fantasy_bracket_slots: Fantasy.FantasyBracketSlots;
  bracket_teams: General.BracketTeams;
  teams: General.Teams;
  games: General.Games;
  /** the `[sport]` url segment */
  path: string;
  /** a slot opens its game when clicked, rather than offering its teams */
  canOpenGames: boolean;
  playInRoundName: string;
  canSelect: (fantasy_bracket_slot: Fantasy.FantasyBracketSlot) => boolean;
  onSelect: (fantasy_bracket_slot: Fantasy.FantasyBracketSlot, team_id: string) => void;
  /** no games, dates or picks to show, only who would meet: drops their space, and a phone goes by region and not by round */
  isProjection?: boolean;
  getTeamHref?: (team_id: string) => string;
  /** "12-1" */
  getRecord?: (team_id: string) => string;
};

type Quadrants = { topLeft: string; bottomLeft: string; topRight: string; bottomRight: string };

/** Read once off the data, since every one of the 63 slots asks for them. */
type BracketIndex = {
  team_id_x_seed: { [team_id: string]: number };
  team_id_x_eliminated: { [team_id: string]: boolean };
  /** keyed by getLine, two teams when they meet in a play-in */
  line_x_team_ids: { [line: string]: string[] };
  /** each region's last slot, and the championship under National */
  region_x_root_id: { [region: string]: string };
  quadrants: Quadrants;
};

export const getLine = (region: string, seed: number) => `${region}_${seed}`;

/**
 * Who won a game, once it has a box score behind it. A null or 0 score never counts as a loss.
 */
export const getGameWinner = (game: General.Game | null): string | null => (game && game.boxscore === 1 ? getWinner(game) : null);

/**
 * Which region sits in which quadrant, read from the pairings the api generated.
 *
 * The layout used to name East, West, South and Midwest directly, with nothing tying the two it
 * drew on the left to the two that actually meet in that semi final.
 */
const getQuadrants = (fantasy_bracket_slots: Fantasy.FantasyBracketSlots, national_id: string | undefined): Quadrants => {
  const national = national_id ? fantasy_bracket_slots[national_id] : null;

  const sideRegions = (final_four_fantasy_bracket_slot_id: string | null | undefined) => {
    const slot = final_four_fantasy_bracket_slot_id ? fantasy_bracket_slots[final_four_fantasy_bracket_slot_id] : null;

    if (!slot) {
      return [];
    }

    return [slot.first_parent_fantasy_bracket_slot_id, slot.second_parent_fantasy_bracket_slot_id]
      .map((id) => (id ? fantasy_bracket_slots[id]?.region : null))
      .filter((region): region is string => !!region);
  };

  const left = sideRegions(national?.first_parent_fantasy_bracket_slot_id);
  const right = sideRegions(national?.second_parent_fantasy_bracket_slot_id);

  return {
    topLeft: left[0] || 'East',
    bottomLeft: left[1] || 'South',
    topRight: right[0] || 'West',
    bottomRight: right[1] || 'Midwest',
  };
};

const getIndex = ({ fantasy_bracket_slots, bracket_teams, games }: BracketData): BracketIndex => {
  const team_id_x_seed: BracketIndex['team_id_x_seed'] = {};
  const team_id_x_eliminated: BracketIndex['team_id_x_eliminated'] = {};
  const line_x_team_ids: BracketIndex['line_x_team_ids'] = {};
  const region_x_root_id: BracketIndex['region_x_root_id'] = {};

  for (const { team_id, region, round, seed } of Object.values(bracket_teams)) {
    team_id_x_seed[team_id] = seed;

    if (round === 1) {
      (line_x_team_ids[getLine(region, seed)] ||= []).push(team_id);
    }
  }

  for (const game of Object.values(games)) {
    const winner = getGameWinner(game);

    if (winner) {
      team_id_x_eliminated[winner === game.home_team_id ? game.away_team_id : game.home_team_id] = true;
    }
  }

  for (const { fantasy_bracket_slot_id, region, round } of Object.values(fantasy_bracket_slots)) {
    if (round === (region === 'National' ? 6 : 4)) {
      region_x_root_id[region] = fantasy_bracket_slot_id;
    }
  }

  return {
    team_id_x_seed,
    team_id_x_eliminated,
    line_x_team_ids,
    region_x_root_id,
    quadrants: getQuadrants(fantasy_bracket_slots, region_x_root_id.National),
  };
};

const BracketContext = createContext<(BracketData & BracketIndex) | null>(null);

export const BracketProvider = ({ data, children }: { data: BracketData; children: React.ReactNode; }) => {
  const { fantasy_bracket_slots, bracket_teams, games } = data;
  const index = useMemo(() => getIndex(data), [fantasy_bracket_slots, bracket_teams, games]);

  return <BracketContext.Provider value = {{ ...data, ...index }}>{children}</BracketContext.Provider>;
};

export const useBracket = (): BracketData & BracketIndex => {
  const data = useContext(BracketContext);

  if (!data) {
    throw new Error('useBracket needs a BracketProvider');
  }

  return data;
};

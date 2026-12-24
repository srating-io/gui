'use client';

import { createContext, useContext } from 'react';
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
};

export const BracketContext = createContext<BracketData | null>(null);

export const useBracket = (): BracketData => {
  const data = useContext(BracketContext);

  if (!data) {
    throw new Error('useBracket needs a BracketContext');
  }

  return data;
};

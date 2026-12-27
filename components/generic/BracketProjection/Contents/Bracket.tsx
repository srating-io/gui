'use client';

import { useMemo } from 'react';
import BracketHelper from '@/components/helpers/Bracket';
import { BracketData, BracketProvider } from '@/components/generic/Bracket/context';
import Layout from '@/components/generic/Bracket/Layout';
import type { BracketProjectionData } from '../load.server';

const Bracket = ({ data, path }: { data: BracketProjectionData; path: string; }) => {
  const bracket: BracketData = useMemo(() => {
    const helper = new BracketHelper({ projection: data.projection, season: data.season });

    return {
      fantasy_bracket_slots: helper.getSlots(),
      bracket_teams: helper.getBracketTeams(),
      teams: data.teams,
      games: {},
      path,
      canOpenGames: false,
      playInRoundName: 'Opening Round',
      canSelect: () => false,
      onSelect: () => {},
    };
  }, [data, path]);

  // only round 1 has teams, so there are no later rounds to pick between on a phone
  return (
    <BracketProvider data = {bracket}>
      <Layout showRoundPicker = {false} />
    </BracketProvider>
  );
};

export default Bracket;

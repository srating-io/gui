'use client';

import { useMemo } from 'react';
import BracketHelper from '@/components/helpers/Bracket';
import Url from '@/components/helpers/Url';
import { BracketData, BracketProvider } from '@/components/generic/Bracket/context';
import Layout from '@/components/generic/Bracket/Layout';
import type { BracketProjectionData } from '../load.server';

const Bracket = ({ data, path }: { data: BracketProjectionData; path: string; }) => {
  const bracket: BracketData = useMemo(() => {
    const helper = new BracketHelper({ projection: data.projection, season: data.season });
    const team_id_x_record = Object.fromEntries(data.projection.field.map(({ team_id, resume }) => [team_id, `${resume.record.wins}-${resume.record.losses}`]));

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
      isProjection: true,
      getTeamHref: (team_id) => Url.team({ sport: path, team: data.teams[team_id] }),
      getRecord: (team_id) => team_id_x_record[team_id],
    };
  }, [data, path]);

  return (
    <BracketProvider data = {bracket}>
      <Layout />
    </BracketProvider>
  );
};

export default Bracket;

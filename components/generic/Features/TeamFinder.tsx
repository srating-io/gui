'use client';

import { useState } from 'react';
import { Inputs } from '@esmalley/react-material-ui';

import TeamSearch from '@/components/generic/FantasyGroup/Contents/Draft/TeamSearch';
import Url from '@/components/helpers/Url';
import { useNavigation } from '@/components/hooks/useNavigation';

import type { FeatureSlug } from './features';
import { trackCta } from './track';

/** Search for a team and land on it, for a page whose best first step is the reader's own team. */
const TeamFinder = (
  { slug, organization_id, division_id, view = null }:
  { slug: FeatureSlug; organization_id: string; division_id: string; view?: string | null },
) => {
  const navigation = useNavigation();
  const [inputHandler] = useState(() => new Inputs());

  const handleSelect = (team_id: string | null) => {
    if (!team_id) {
      return;
    }

    trackCta(slug, 'Team search');
    navigation.team(Url.team({ organization_id, team: { team_id }, view }));
  };

  return (
    <div style = {{ maxWidth: 400, margin: '0px auto 14px auto', textAlign: 'left' }}>
      <TeamSearch inputHandler = {inputHandler} organization_id = {organization_id} division_id = {division_id} handleSelect = {handleSelect} />
    </div>
  );
};

export default TeamFinder;

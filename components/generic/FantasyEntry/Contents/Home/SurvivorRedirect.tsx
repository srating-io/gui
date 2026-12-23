'use client';

import { useEffect, useRef } from 'react';
import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';

/** A survivor entry is viewed on its league's survivor page, so an old or shared link to it lands there. */
const SurvivorRedirect = () => {
  const navigation = useNavigation();
  const fantasy_entry_id = useAppSelector((state) => state.fantasyEntryReducer.fantasy_entry.fantasy_entry_id);
  const fantasy_group_id = useAppSelector((state) => state.fantasyEntryReducer.fantasy_group.fantasy_group_id);
  const redirected = useRef(false);

  useEffect(() => {
    if (!fantasy_entry_id || !fantasy_group_id || redirected.current) {
      return;
    }

    redirected.current = true;
    // replaced, or the back button would only bounce off this page
    navigation.fantasy_group(`/fantasy_group/${fantasy_group_id}?view=survivor&fantasy_entry_id=${fantasy_entry_id}`, null, false);
  }, [navigation, fantasy_entry_id, fantasy_group_id]);

  return null;
};

export default SurvivorRedirect;

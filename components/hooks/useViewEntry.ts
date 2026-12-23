'use client';

import { useCallback } from 'react';
import { Fantasy } from '@srating-io/types';
import FantasyGroup from '@/components/helpers/FantasyGroup';
import { useNavigation } from '@/components/hooks/useNavigation';

/** Opens an entry from its league page. Survivor's live on the league's own survivor view, the rest have a page. */
const useViewEntry = (fantasy_group: Fantasy.FantasyGroup) => {
  const navigation = useNavigation();
  const isSurvivor = new FantasyGroup({ fantasy_group }).isSurvivor();

  return useCallback((fantasy_entry_id: string) => {
    if (isSurvivor) {
      navigation.fantasyGroupView({ view: 'survivor', fantasy_entry_id });
      return;
    }

    navigation.fantasy_entry(`/fantasy_entry/${fantasy_entry_id}`);
  }, [navigation, isSurvivor]);
};

export default useViewEntry;

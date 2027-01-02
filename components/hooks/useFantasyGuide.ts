'use client';

import { Fantasy } from '@srating-io/types';
import { useClientAPI } from '@/components/clientAPI';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/fantasy_group-slice';
import { setDataKey as setDisplayDataKey } from '@/redux/features/display-slice';

// Drop for Fantasy.FantasyGroupUser once the gui is on a types version that has the column. Null is a
// member who never chose, missing is an api older than the column.
type Member = Fantasy.FantasyGroupUser & { guide_dismissed?: number | null };

/**
 * Whether the how it works guide is closed in the open league. Saved on the membership, so it follows
 * the user between devices. This browser's own copy covers anyone looking in who is not a member.
 */
const useFantasyGuide = () => {
  const dispatch = useAppDispatch();

  const fantasy_group_id = useAppSelector((state) => state.fantasyGroupReducer.fantasy_group.fantasy_group_id);
  const fantasy_group_users = useAppSelector((state) => state.fantasyGroupReducer.fantasy_group_users);
  const local = useAppSelector((state) => state.displayReducer.fantasyGuideDismissed);
  const user = useAppSelector((state) => state.userReducer.user);
  const session_id = useAppSelector((state) => state.userReducer.session_id);

  const user_id = user?.user_id;
  const member: Member | undefined = user_id ? Object.values(fantasy_group_users || {}).find((row) => row.user_id === user_id) : undefined;
  const saved = member?.guide_dismissed ?? null;

  const setDismissed = (dismissed: boolean) => {
    const next = { ...(local || {}) };

    if (dismissed) {
      next[fantasy_group_id] = 1;
    } else {
      delete next[fantasy_group_id];
    }

    dispatch(setDisplayDataKey({ key: 'fantasyGuideDismissed', value: next }));

    if (!member) {
      return;
    }

    const updated: Member = { ...member, guide_dismissed: dismissed ? 1 : 0 };

    dispatch(setDataKey({ key: 'fantasy_group_users', value: { ...fantasy_group_users, [member.fantasy_group_user_id]: updated } }));

    // not worth an error if it fails, since this browser still remembers
    useClientAPI({
      class: 'fantasy_group_user',
      function: 'setGuideDismissed',
      arguments: { fantasy_group_id, dismissed },
    }).catch(() => {});
  };

  return {
    dismissed: saved === null ? fantasy_group_id in (local || {}) : +saved === 1,
    // signed in, but not known as whom yet, so a guide closed elsewhere would flash up
    pending: !!session_id && !user_id,
    setDismissed,
  };
};

export default useFantasyGuide;

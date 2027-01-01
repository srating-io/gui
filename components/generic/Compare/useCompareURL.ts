'use client';

import { useCallback, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAppDispatch } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/compare-slice';

type Changes = {
  view?: string;
  subview?: string | null;
  home_team_id?: string | null;
  away_team_id?: string | null;
  home_player_id?: string | null;
  away_player_id?: string | null;
  season?: number;
};

/**
 * Change what is being compared, and have the server load it. The slice writes its own keys to the
 * url; the season is the one it leaves alone.
 */
const useCompareURL = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathName = usePathname();
  const [, startTransition] = useTransition();

  return useCallback((changes: Changes) => {
    dispatch(setDataKey({ key: 'loadingView', value: true }));

    for (const key of Object.keys(changes) as (keyof Changes)[]) {
      dispatch(setDataKey({ key, value: changes[key] as string | number | null }));
    }

    const current = new URLSearchParams(window.location.search);

    if (changes.season) {
      current.set('season', changes.season.toString());
    }

    const search = current.toString();

    startTransition(() => {
      router.replace(`${pathName}${search ? `?${search}` : ''}`);
    });
  }, [dispatch, router, pathName]);
};

export default useCompareURL;

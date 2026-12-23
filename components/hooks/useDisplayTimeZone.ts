import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * The zone to print a game time in: Eastern on the server and through hydration, then undefined,
 * meaning the browser's own. The server runs in UTC, so its local time never matched the visitor's.
 */
const useDisplayTimeZone = (): string | undefined => (
  useSyncExternalStore<string | undefined>(subscribe, () => undefined, () => 'America/New_York')
);

export default useDisplayTimeZone;

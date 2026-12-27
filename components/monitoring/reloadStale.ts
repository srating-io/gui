/**
 * A deploy deletes the previous build's chunks, so a tab left open across one breaks on the next
 * chunk it asks for. Reload it onto the new build, once.
 */
const KEY = 'reloaded_for_release';

let checking = false;

export const reloadIfStale = async (error: unknown): Promise<void> => {
  if (checking || (error as { name?: string } | null)?.name !== 'ChunkLoadError') {
    return;
  }

  checking = true;

  try {
    // a dropped connection fails a chunk too, and reloading then would lose a page that still works
    const response = await fetch('/health', { cache: 'no-store' });
    const { release } = await response.json();

    if (!release || release === process.env.COMMIT_HASH || sessionStorage.getItem(KEY) === release) {
      return;
    }

    // written before the reload: if storage throws there is no loop guard, so there is no reload
    sessionStorage.setItem(KEY, release);
    window.location.reload();
  } catch {
    // offline, or storage is blocked; the error is already reported
  } finally {
    checking = false;
  }
};

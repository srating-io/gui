'use client';

import { useEffect, useState } from 'react';
import { toast } from '@esmalley/ts-utils';
import { Fantasy, General } from '@srating-io/types';
import { useClientAPI } from '@/components/clientAPI';
import { getRowKey } from './rows';

/**
 * Choosing on a slate: one selection per slate, so choosing another row moves it and choosing
 * the chosen row again clears it. Both rewrite the entry's one row for the slate.
 *
 * Shown optimistically and rolled back on a failure, so the table and the best-available strip
 * agree on what is chosen while the request is in flight.
 */
const useSurvivorSelect = (
  {
    fantasy_slate,
    fantasy_entry,
    selected_key,
    onSelected,
  }:
  {
    fantasy_slate: Fantasy.FantasySlate;
    fantasy_entry: Fantasy.FantasyEntry | null;
    /** the chosen row, from getRowKey */
    selected_key: string | null;
    onSelected: (fantasy_selections: Fantasy.FantasySelections) => void;
  },
) => {
  const [selectedKey, setSelectedKey] = useState<string | null>(selected_key);
  const [sending, setSending] = useState(false);

  // the slate or the entry changed under us, or a broadcast moved the selection
  useEffect(() => {
    setSelectedKey(selected_key);
  }, [selected_key]);

  const toggle = (game: General.Game, team_id: string) => {
    if (sending || !fantasy_entry) {
      return;
    }

    const key = getRowKey(game.game_id, team_id);
    const next = key === selectedKey ? null : key;
    const previous = selectedKey;

    setSelectedKey(next);
    setSending(true);

    const rollBack = (message: string) => {
      setSending(false);
      setSelectedKey(previous);
      toast.error(message);
    };

    useClientAPI({
      class: 'fantasy_selection',
      function: 'select',
      arguments: {
        fantasy_entry_id: fantasy_entry.fantasy_entry_id,
        fantasy_slate_id: fantasy_slate.fantasy_slate_id,
        // a clear has to name the game holding the selection, which is this row's
        game_id: game.game_id,
        team_id: next ? team_id : null,
      },
    })
      .then((data) => {
        if (!data || data.error) {
          rollBack(data && data.error ? data.error : 'Could not save that selection');
          return;
        }

        setSending(false);
        onSelected(data.fantasy_selections || {});
      })
      .catch(() => rollBack('Could not save that selection'));
  };

  return { selectedKey, sending, toggle };
};

export default useSurvivorSelect;

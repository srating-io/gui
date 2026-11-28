'use client';

import { useState } from 'react';
import { useAppSelector } from '@/redux/hooks';
import AccountHandler from '@/components/generic/AccountHandler';


export type AccountGate = (title: string, run: () => void) => void;

type PendingAction = { title: string; run: () => void };

/**
 * Runs an action straight away when signed in, otherwise after the login modal succeeds.
 * One modal for the page, so create and join cannot open two at once.
 */
const useAccountGate = () => {
  const session_id = useAppSelector((state) => state.userReducer.session_id);
  const [pending, setPending] = useState<PendingAction | null>(null);

  const gate: AccountGate = (title, run) => {
    if (session_id) {
      run();
      return;
    }

    setPending({ title, run });
  };

  const modal = (
    <AccountHandler
      open = {!!pending}
      closeHandler = {() => setPending(null)}
      loginCallback = {() => pending?.run()}
      title = {pending?.title}
    />
  );

  return { gate, modal };
};

export default useAccountGate;

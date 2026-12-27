'use client';

import { useEffect, useState } from 'react';
import { Dates } from '@esmalley/ts-utils';

/** `1d 2h 3m 4s` until a utc datetime, or null once it has passed so the caller words that itself. */
export const formatCountdown = (datetime: string, now: Date): string | null => {
  const difference = Dates.parse(datetime, true).getTime() - now.getTime();

  if (difference <= 0) {
    return null;
  }

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((difference / 1000 / 60) % 60);
  const seconds = Math.floor((difference / 1000) % 60);

  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
};

/** Ticks every second, so call it from a small component rather than a whole page. */
const useCountdown = (datetime: string): string | null => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return formatCountdown(datetime, now);
};

export default useCountdown;

'use client';

import { useEffect, useState } from 'react';

/** An element's rendered width, kept current as it resizes or animates. */
export const useElementWidth = (element: HTMLElement | null): number | null => {
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    if (!element) {
      return undefined;
    }
    const observer = new ResizeObserver(() => setWidth(element.offsetWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  return width;
};

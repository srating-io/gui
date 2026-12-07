import { RefObject, useEffect, useRef } from 'react';

/**
 * Runs `onVisible` once, the first time the element comes within `rootMargin` of the viewport.
 * The maps use it so a map below the fold never loads its library, or bills a google load.
 */
const useWhenVisible = (ref: RefObject<HTMLElement | null>, onVisible: () => void, rootMargin = '200px') => {
  const doneRef = useRef(false);
  const onVisibleRef = useRef(onVisible);
  onVisibleRef.current = onVisible;

  useEffect(() => {
    if (!ref.current || doneRef.current) {
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting) && !doneRef.current) {
        doneRef.current = true;
        observer.disconnect();
        onVisibleRef.current();
      }
    }, { rootMargin });

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [ref, rootMargin]);
};

export default useWhenVisible;

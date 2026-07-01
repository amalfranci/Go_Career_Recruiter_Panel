import { useState, useEffect } from 'react';

/**
 * Subscribes to a CSS media query. Updates when the viewport crosses the breakpoint.
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** App shell: sidebar becomes drawer below this width (px). */
export const LAYOUT_MOBILE_MAX = 900;

export function useLayoutMobile() {
  return useMediaQuery(`(max-width: ${LAYOUT_MOBILE_MAX}px)`);
}

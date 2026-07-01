import { useState, useEffect } from 'react';

/** Observe element size for react-window list height */
export function useElementSize(ref) {
  const [size, setSize] = useState({ width: 0, height: 400 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const update = () => {
      setSize({ width: el.clientWidth, height: el.clientHeight });
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  return size;
}

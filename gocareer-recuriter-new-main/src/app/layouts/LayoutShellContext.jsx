import { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { LAYOUT_MOBILE_MAX } from '../../hooks/useMediaQuery.js';

const LayoutShellContext = createContext(null);

export function LayoutShellProvider({ children }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${LAYOUT_MOBILE_MAX}px)`);
    const sync = () => {
      setIsMobile(mq.matches);
      if (!mq.matches) setMobileNavOpen(false);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const value = useMemo(
    () => ({
      isMobile,
      mobileNavOpen,
      setMobileNavOpen,
      openMobileNav: () => setMobileNavOpen(true),
      closeMobileNav: () => setMobileNavOpen(false),
    }),
    [isMobile, mobileNavOpen],
  );

  return <LayoutShellContext.Provider value={value}>{children}</LayoutShellContext.Provider>;
}

export function useLayoutShell() {
  const ctx = useContext(LayoutShellContext);
  if (!ctx) {
    return {
      isMobile: false,
      mobileNavOpen: false,
      setMobileNavOpen: () => {},
      openMobileNav: () => {},
      closeMobileNav: () => {},
    };
  }
  return ctx;
}

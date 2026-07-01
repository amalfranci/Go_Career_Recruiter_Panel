import { useEffect } from 'react';
import { useSidebar } from '@/components/ui/sidebar';
import { useLayoutShell } from '@/app/layouts/LayoutShellContext';

/** Sync legacy Header mobile menu with shadcn sidebar sheet. */
export function LayoutShellBridge() {
  const { mobileNavOpen, closeMobileNav } = useLayoutShell();
  const { isMobile, setOpenMobile, openMobile } = useSidebar();

  useEffect(() => {
    if (!isMobile) return;
    setOpenMobile(mobileNavOpen);
  }, [mobileNavOpen, isMobile, setOpenMobile]);

  useEffect(() => {
    if (!isMobile) return;
    if (!openMobile && mobileNavOpen) closeMobileNav();
  }, [openMobile, isMobile, mobileNavOpen, closeMobileNav]);

  return null;
}
